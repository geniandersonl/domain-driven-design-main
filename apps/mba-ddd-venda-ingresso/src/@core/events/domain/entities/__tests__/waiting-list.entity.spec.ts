import { CustomerId } from '../customer.entity';
import { EventId } from '../event.entity';
import { EventSectionId } from '../event-section';
import { EventSpotId } from '../event-spot';
import { Order, OrderStatus } from '../order.entity';
import { WaitingList } from '../waiting-list.entity';
import { WaitingListEntryStatus } from '../waiting-list-entry';
import { OrderCancelled } from '../../events/domain-events/order-cancelled.event';
import { CustomerJoinedWaitingList } from '../../events/domain-events/customer-joined-waiting-list.event';
import { SpotOfferedToWaitingCustomer } from '../../events/domain-events/spot-offered-to-waiting-customer.event';

describe('WaitingList & Order cancellation domain tests', () => {
  test('should cancel an order and emit OrderCancelled with event_spot_id', () => {
    const spotId = new EventSpotId();
    const order = Order.create({
      customer_id: new CustomerId(),
      amount: 100,
      event_spot_id: spotId,
    });
    order.clearEvents();

    order.cancel();

    expect(order.status).toBe(OrderStatus.CANCELLED);
    expect(order.events.size).toBe(1);
    const event = [...order.events][0] as OrderCancelled;
    expect(event).toBeInstanceOf(OrderCancelled);
    expect(event.event_spot_id.equals(spotId)).toBe(true);
    expect(() => order.cancel()).toThrow('Order already cancelled');
  });

  test('should add entries, prevent duplicate PENDING, and notify first pending', () => {
    const list = WaitingList.create({
      event_id: new EventId(),
      section_id: new EventSectionId(),
    });
    const customerA = new CustomerId();
    const customerB = new CustomerId();

    const entryA = list.addEntry(customerA);
    expect(entryA.status).toBe(WaitingListEntryStatus.PENDING);
    expect(() => list.addEntry(customerA)).toThrow(
      'Customer already in waiting list',
    );

    list.addEntry(customerB);
    expect(
      [...list.entries.getItems()].length,
    ).toBe(2);
    expect(
      [...list.events].filter((e) => e instanceof CustomerJoinedWaitingList)
        .length,
    ).toBe(2);

    const spotId = new EventSpotId();
    const notified = list.notifyNextPending(spotId);
    expect(notified?.customer_id.equals(customerA)).toBe(true);
    expect(entryA.status).toBe(WaitingListEntryStatus.NOTIFIED);
    expect(
      [...list.events].some((e) => e instanceof SpotOfferedToWaitingCustomer),
    ).toBe(true);
  });

  test('should do nothing when notifying empty waiting list', () => {
    const list = WaitingList.create({
      event_id: new EventId(),
      section_id: new EventSectionId(),
    });

    const result = list.notifyNextPending(new EventSpotId());
    expect(result).toBeNull();
    expect(list.events.size).toBe(0);
  });
});
