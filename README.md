# MBA Full Cycle — Domain-Driven Design (Lista de Espera de Ingressos)

Implementação completa da feature de **Lista de Espera de Ingressos**, estendendo a plataforma de venda de ingressos com cancelamento de pedido, liberação de lugar e promoção/notificação reativa do primeiro cliente da fila via eventos de domínio, política e evento de integração no RabbitMQ.

## Como subir o ambiente e rodar os testes

```bash
docker-compose up -d
npm install
npx mikro-orm schema:fresh --run
npm run start:dev
npx nest start emails
```

Para executar a suíte de testes:

```bash
npm test
```

> **Nota:** após rodar os testes de infraestrutura (que recriam apenas as entidades de cada spec), execute `npx mikro-orm schema:fresh --run` antes de subir a API novamente para garantir a tabela `stored_event`.

## Fronteira do agregado `WaitingList`

A `WaitingList` foi modelada como um agregado separado, referenciando `Event` apenas por ID (`event_id` e `section_id`). Em DDD, manter listas de espera potencialmente grandes dentro do agregado `Event` aumentaria demais o tamanho do agregado, causaria contenção transacional e acoplaria regras de disponibilidade/compra com regras de fila. Separar `WaitingList` preserva a coesão, reduz o escopo das transações e permite que a promoção aconteça de forma desacoplada por eventos.

## Cadeia completa do cancelamento

1. `POST /events/:event_id/orders/:order_id/cancel` aciona `OrderService.cancel(...)` dentro de `ApplicationService.run(...)`.
2. `Order.cancel()` altera o status para `CANCELLED` e registra `OrderCancelled` (com `event_spot_id`).
3. `OrderCancelledHandler` reage a `OrderCancelled`, localiza o `Event` via `IEventRepository.findByEventSpotId`, executa `event.markSpotAsAvailable(spot_id)` (que registra `EventSpotReleased`), remove a `SpotReservation` e publica os eventos do agregado via `DomainEventManager`.
4. `EventSpotReleasedHandler` reage a `EventSpotReleased`, carrega a `WaitingList` da seção, chama `notifyNextPending(spot_id)` (que marca a primeira entrada `PENDING` como `NOTIFIED` e registra `SpotOfferedToWaitingCustomer`), persiste e publica os eventos de domínio e integração.
5. `SpotOfferedToWaitingCustomerIntegrationEvent` é enfileirado na fila Bull `integration-events`, enviado pelo `IntegrationEventsPublisher` para o RabbitMQ (`amq.direct`) e consumido pelo `ConsumerService` em `apps/emails`.

## Artefatos de Design Estratégico

- [Event Storming](docs/event-storming.excalidraw)
- [Linguagem Ubíqua](docs/linguagem-ubiqua.md)
