import { IIntegrationEvent } from '../../../../common/domain/integration-event';
import { SpotOfferedToWaitingCustomer } from '../domain-events/spot-offered-to-waiting-customer.event';

export class SpotOfferedToWaitingCustomerIntegrationEvent
  implements IIntegrationEvent
{
  declare event_name: string;
  declare payload: {
    customer_id: string;
    event_id: string;
    section_id: string;
    spot_id: string;
  };
  declare event_version: number;
  declare occurred_on: Date;

  constructor(event: SpotOfferedToWaitingCustomer) {
    this.event_name = SpotOfferedToWaitingCustomerIntegrationEvent.name;
    this.payload = {
      customer_id: event.customer_id.value,
      event_id: event.event_id.value,
      section_id: event.section_id.value,
      spot_id: event.spot_id.value,
    };
    this.event_version = 1;
    this.occurred_on = event.occurred_on;
  }
}
