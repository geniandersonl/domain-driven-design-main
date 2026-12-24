import { Entity } from '../../../common/domain/entity';
import Uuid from '../../../common/domain/value-objects/uuid.vo';
import { CustomerId } from './customer.entity';

export enum WaitingListEntryStatus {
  PENDING = 'PENDING',
  NOTIFIED = 'NOTIFIED',
}

export class WaitingListEntryId extends Uuid {}

export type WaitingListEntryConstructorProps = {
  id?: WaitingListEntryId | string;
  customer_id: CustomerId;
  status?: WaitingListEntryStatus;
  created_at?: Date;
};

export type WaitingListEntryCreateCommand = {
  customer_id: CustomerId;
};

export class WaitingListEntry extends Entity {
  id: WaitingListEntryId;
  customer_id: CustomerId;
  status: WaitingListEntryStatus;
  created_at: Date;

  constructor(props: WaitingListEntryConstructorProps) {
    super();
    this.id =
      typeof props.id === 'string'
        ? new WaitingListEntryId(props.id)
        : props.id ?? new WaitingListEntryId();
    this.customer_id = props.customer_id;
    this.status = props.status ?? WaitingListEntryStatus.PENDING;
    this.created_at = props.created_at ?? new Date();
  }

  static create(command: WaitingListEntryCreateCommand) {
    return new WaitingListEntry({
      customer_id: command.customer_id,
      status: WaitingListEntryStatus.PENDING,
      created_at: new Date(),
    });
  }

  markAsNotified() {
    this.status = WaitingListEntryStatus.NOTIFIED;
  }

  toJSON() {
    return {
      id: this.id.value,
      customer_id: this.customer_id.value,
      status: this.status,
      created_at: this.created_at,
    };
  }
}
