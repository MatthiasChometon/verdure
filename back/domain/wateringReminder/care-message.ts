import { Injectable } from '@nestjs/common';
import { DueCareTask } from '../plantCare/type';
import type { PushNotificationPayload } from '../../infrastructure/push/type';
import { normaliseLocale } from '../user/locale';
import { CARE_COPY } from './care-copy';

// Turns the care tasks due today into the notification the browser will show,
// localised to the user's language. Pure — unit-tested on wording and plural.
@Injectable()
export class CareReminderMessage {
  build(dueTasks: DueCareTask[], locale: string): PushNotificationPayload {
    const copy = CARE_COPY[normaliseLocale(locale)];
    const [only] = dueTasks;
    const body =
      only !== undefined && dueTasks.length === 1
        ? copy.one(only.plantName, copy.task[only.careType])
        : copy.many(dueTasks.length);
    return { title: copy.title, body, url: '/' };
  }
}
