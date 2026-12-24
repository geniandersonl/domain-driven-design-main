import { AggregateRoot } from '../../../common/domain/aggregate-root';
import { CustomerId } from './customer.entity';
import { EventSpotId } from './event-spot';
import Uuid from '../../../common/domain/value-objects/uuid.vo';
import { OrderCreated } from '../events/domain-events/order-created.event';
import { OrderPaid } from '../events/domain-events/order-paid.event';
import { OrderCancelled } from '../events/domain-events/order-cancelled.event';

export enum OrderStatus {
  PENDING,
  PAID,
  CANCELLED,
}

export class OrderId extends Uuid {}

export type OrderConstructorProps = {
  id?: OrderId | string;
  customer_id: CustomerId;
  amount: number;
  event_spot_id: EventSpotId;
  status?: OrderStatus;
};

export class Order extends AggregateRoot {
  id: OrderId;
  customer_id: CustomerId;
  amount: number;
  event_spot_id: EventSpotId;
  status: OrderStatus = OrderStatus.PENDING;

  constructor(props: OrderConstructorProps) {
    super();
    this.id =
      typeof props.id === 'string'
        ? new OrderId(props.id)
        : props.id ?? new OrderId();
    this.customer_id = props.customer_id;
    this.amount = props.amount;
    this.event_spot_id = props.event_spot_id;
    this.status = props.status ?? OrderStatus.PENDING;
  }

  static create(props: OrderConstructorProps) {
    const order = new Order(props);
    order.addEvent(
      new OrderCreated(
        order.id,
        order.customer_id,
        order.amount,
        order.event_spot_id,
        order.status,
      ),
    );
    return order;
  }

  pay() {
    this.status = OrderStatus.PAID;
    this.addEvent(new OrderPaid(this.id, this.status));
  }

  cancel() {
    if (this.status === OrderStatus.CANCELLED) {
      throw new Error('Order already cancelled');
    }
    this.status = OrderStatus.CANCELLED;
    this.addEvent(
      new OrderCancelled(this.id, this.status, this.event_spot_id),
    );
  }

  toJSON() {
    return {
      id: this.id.value,
      customer_id: this.customer_id.value,
      amount: this.amount,
      event_spot_id: this.event_spot_id.value,
      status: OrderStatus[this.status],
    };
  }
}
