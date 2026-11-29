import { Injectable } from '@nestjs/common';
import type { PushNotificationPayload } from '../../infrastructure/push/type';
import { normaliseLocale } from '../user/locale';
import { DuePlant } from '../watering/type';
import { WATERING_COPY } from './watering-copy';

// Turns the plants due today into the notification the browser will show,
// localised to the user's language. Pure — unit-tested on wording and plural.
@Injectable()
export class ReminderMessage {
  build(duePlants: DuePlant[], locale: string): PushNotificationPayload {
    const copy = WATERING_COPY[normaliseLocale(locale)];
    const [only] = duePlants;
    const body =
      only !== undefined && duePlants.length === 1
        ? copy.one(only.name)
        : copy.many(duePlants.length);
    // Land on the collection, where the reader can water straight away.
    return { title: copy.title, body, url: '/' };
  }
}
