import { AggregateRoot } from '../../../common/domain/aggregate-root';
import {
  AnyCollection,
  ICollection,
  MyCollectionFactory,
} from '../../../common/domain/my-collection';
import Uuid from '../../../common/domain/value-objects/uuid.vo';
import { CustomerId } from './customer.entity';
import { EventId } from './event.entity';
import { EventSectionId } from './event-section';
import { EventSpotId } from './event-spot';
import {
  WaitingListEntry,
  WaitingListEntryStatus,
} from './waiting-list-entry';
import { CustomerJoinedWaitingList } from '../events/domain-events/customer-joined-waiting-list.event';
import { SpotOfferedToWaitingCustomer } from '../events/domain-events/spot-offered-to-waiting-customer.event';

export class WaitingListId extends Uuid {}

export type WaitingListConstructorProps = {
  id?: WaitingListId | string;
  event_id: EventId;
  section_id: EventSectionId;
  entries?: AnyCollection<WaitingListEntry>;
};

export type WaitingListCreateCommand = {
  event_id: EventId;
  section_id: EventSectionId;
};

export class WaitingList extends AggregateRoot {
  id: WaitingListId;
  event_id: EventId;
  section_id: EventSectionId;
  private _entries: ICollection<WaitingListEntry>;

  constructor(props: WaitingListConstructorProps) {
    super();
    this.id =
      typeof props.id === 'string'
        ? new WaitingListId(props.id)
        : props.id ?? new WaitingListId();
    this.event_id = props.event_id;
    this.section_id = props.section_id;
    this._entries = MyCollectionFactory.create<WaitingListEntry>(
      this,
      'entries',
    );
    if (props.entries) {
      this._entries.add(...props.entries);
    }
  }

  static create(command: WaitingListCreateCommand) {
    return new WaitingList({
      event_id: command.event_id,
      section_id: command.section_id,
    });
  }

  get entries(): ICollection<WaitingListEntry> {
    return this._entries;
  }

  set entries(entries: AnyCollection<WaitingListEntry>) {
    this._entries = MyCollectionFactory.createFrom<WaitingListEntry>(entries);
  }

  addEntry(customerId: CustomerId): WaitingListEntry {
    const existingPending = this.entries.find(
      (entry) =>
        entry.customer_id.equals(customerId) &&
        entry.status === WaitingListEntryStatus.PENDING,
    );
    if (existingPending) {
      throw new Error('Customer already in waiting list');
    }

    const entry = WaitingListEntry.create({ customer_id: customerId });
    this.entries.add(entry);
    this.addEvent(
      new CustomerJoinedWaitingList(
        this.id,
        customerId,
        this.event_id,
        this.section_id,
      ),
    );
    return entry;
  }

  notifyNextPending(spotId: EventSpotId): WaitingListEntry | null {
    const sorted = [...this.entries.getItems()].sort(
      (a, b) => a.created_at.getTime() - b.created_at.getTime(),
    );
    const nextEntry = sorted.find(
      (entry) => entry.status === WaitingListEntryStatus.PENDING,
    );
    if (!nextEntry) {
      return null;
    }
    nextEntry.markAsNotified();
    this.addEvent(
      new SpotOfferedToWaitingCustomer(
        this.id,
        nextEntry.customer_id,
        this.event_id,
        this.section_id,
        spotId,
      ),
    );
    return nextEntry;
  }

  toJSON() {
    return {
      id: this.id.value,
      event_id: this.event_id.value,
      section_id: this.section_id.value,
      entries: [...this.entries.getItems()]
        .sort((a, b) => a.created_at.getTime() - b.created_at.getTime())
        .map((entry) => entry.toJSON()),
    };
  }
}
