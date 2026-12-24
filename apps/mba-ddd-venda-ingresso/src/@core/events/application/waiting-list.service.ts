import { ApplicationService } from '../../common/application/application.service';
import { CustomerId } from '../domain/entities/customer.entity';
import { EventId } from '../domain/entities/event.entity';
import { EventSectionId } from '../domain/entities/event-section';
import { WaitingList } from '../domain/entities/waiting-list.entity';
import { ICustomerRepository } from '../domain/repositories/customer-repository.interface';
import { IEventRepository } from '../domain/repositories/event-repository.interface';
import { IWaitingListRepository } from '../domain/repositories/waiting-list-repository.interface';

export class WaitingListService {
  constructor(
    private waitingListRepo: IWaitingListRepository,
    private customerRepo: ICustomerRepository,
    private eventRepo: IEventRepository,
    private applicationService: ApplicationService,
  ) {}

  async join(input: {
    event_id: string;
    section_id: string;
    customer_id: string;
  }) {
    const customer = await this.customerRepo.findById(input.customer_id);
    if (!customer) {
      throw new Error('Customer not found');
    }

    const event = await this.eventRepo.findById(input.event_id);
    if (!event) {
      throw new Error('Event not found');
    }

    const section = event.sections.find((s) =>
      s.id.equals(new EventSectionId(input.section_id)),
    );
    if (!section) {
      throw new Error('Section not found');
    }

    if (section.hasAvailableSpots()) {
      throw new Error('Section is not sold out');
    }

    return this.applicationService.run(async () => {
      const eventId = new EventId(input.event_id);
      const sectionId = new EventSectionId(input.section_id);
      let waitingList = await this.waitingListRepo.findByEventAndSection(
        eventId,
        sectionId,
      );
      if (!waitingList) {
        waitingList = WaitingList.create({
          event_id: eventId,
          section_id: sectionId,
        });
      }

      const entry = waitingList.addEntry(new CustomerId(input.customer_id));
      await this.waitingListRepo.add(waitingList);
      return entry;
    });
  }

  async list(input: { event_id: string; section_id: string }) {
    const waitingList = await this.waitingListRepo.findByEventAndSection(
      new EventId(input.event_id),
      new EventSectionId(input.section_id),
    );
    if (!waitingList) {
      return [];
    }
    return [...waitingList.entries.getItems()]
      .sort((a, b) => a.created_at.getTime() - b.created_at.getTime())
      .map((entry) => entry.toJSON());
  }
}
