import { Injectable } from '@nestjs/common';
import { CareDueService } from '../plantCare/due.service';
import { CareType } from '../plantCare/enum';
import { CareRepository } from '../plantCare/repository';
import { WateringRepository } from '../watering/repository';
import { WateringScheduleService } from '../watering/schedule.service';
import type { PlantWateringRecord } from '../watering/type';
import type { CareScheduleRecord } from '../plantCare/type';
import { normaliseLocale } from '../user/locale';
import { CARE_LABEL, COPY } from './copy';
import { buildIcsFeed } from './ics-builder';
import type { FeedCopy, FeedEvent } from './type';

// Aggregates every plant's watering + care schedules into one live ICS feed:
// one non-recurring event per due task, recomputed fresh on each fetch.
@Injectable()
export class CalendarFeedService {
  constructor(
    private readonly watering: WateringRepository,
    private readonly wateringSchedule: WateringScheduleService,
    private readonly care: CareRepository,
    private readonly careDue: CareDueService,
  ) {}

  async icsFor(userId: string, locale: string): Promise<string> {
    const [wateringRecords, careRecords] = await Promise.all([
      this.watering.wateringRecordsFor(userId),
      this.care.careRecordsFor(userId),
    ]);
    const language = normaliseLocale(locale);

    return buildIcsFeed([
      ...this.wateringEvents(wateringRecords, COPY[language]),
      ...this.careEvents(careRecords, COPY[language], CARE_LABEL[language]),
    ]);
  }

  private wateringEvents(
    records: PlantWateringRecord[],
    copy: FeedCopy,
  ): FeedEvent[] {
    return records.flatMap((record): FeedEvent[] => {
      const dueOn = this.wateringSchedule.nextDue(
        record.lastWateredOn,
        record.summerDays,
        record.winterDays,
      );
      return dueOn === null
        ? []
        : [
            {
              uid: `watering-${record.id}`,
              title: copy.wateringTitle(record.name),
              description: copy.wateringDescription(record.name),
              dueOn,
            },
          ];
    });
  }

  private careEvents(
    records: CareScheduleRecord[],
    copy: FeedCopy,
    careLabel: Record<CareType, string>,
  ): FeedEvent[] {
    return records.flatMap((record): FeedEvent[] => {
      const dueOn = this.careDue.nextDueOn(
        record.lastDoneOn,
        record.intervalDays,
      );
      const task = careLabel[record.careType];
      return dueOn === null
        ? []
        : [
            {
              uid: `care-${record.plantId}-${record.careType}`,
              title: copy.careTitle(record.plantName, task),
              description: copy.careDescription(record.plantName, task),
              dueOn,
            },
          ];
    });
  }
}
