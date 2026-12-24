# Linguagem Ubíqua — Lista de Espera de Ingressos

| Termo | Definição |
| --- | --- |
| **Pedido (`Order`)** | Intenção de compra de um ingresso vinculada a um cliente e a um lugar (`event_spot_id`), com status `PENDING`, `PAID` ou `CANCELLED`. |
| **Cancelamento de Pedido (`Order.cancel`)** | Operação de domínio que altera o pedido para `CANCELLED` (vedando cancelamento duplicado) e registra o evento `OrderCancelled`. |
| **Lugar (`EventSpot`)** | Unidade reservável dentro de uma seção de evento; pode estar disponível (`is_reserved = false`) ou reservado (`is_reserved = true`). |
| **Liberação de Lugar (`Event.markSpotAsAvailable`)** | Operação inversa à reserva no agregado `Event` que localiza a seção dona do `spot_id`, devolve o lugar para disponível e registra `EventSpotReleased`. |
| **Trava de Reserva (`SpotReservation`)** | Registro de bloqueio identificado pelo `spot_id` que impede dupla venda; é removido quando o lugar é liberado. |
| **Lista de Espera (`WaitingList`)** | Agregado independente por par `(event_id, section_id)` que mantém a fila ordenada de clientes interessados em uma seção esgotada. |
| **Entrada na Lista de Espera (`WaitingListEntry`)** | Entidade filha da `WaitingList` que registra o `customer_id`, a ordem de chegada (`created_at`) e o status (`PENDING` ou `NOTIFIED`). |
| **Seção Esgotada** | Condição em que nenhum lugar publicado da seção está disponível para reserva (`!section.hasAvailableSpots()`). |
| **Notificação / Oferta de Vaga (`SpotOfferedToWaitingCustomer`)** | Evento de domínio emitido quando a política promove a primeira entrada `PENDING` para `NOTIFIED`, originando um evento de integração para o contexto de e-mails. |
| **Política de Promoção (`EventSpotReleasedHandler`)** | Regra reativa que, ao receber `EventSpotReleased`, consulta a `WaitingList` da seção e aciona a notificação do próximo cliente pendente. |
