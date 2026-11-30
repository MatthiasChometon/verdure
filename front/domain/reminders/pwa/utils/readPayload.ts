import { parseReminderPayload, textReminderPayload } from '../payload';
import type { ReminderPayload } from '../types/reminderPayload.type';

// The body of a push message, as the service worker receives it.
type PushBody = { json: () => unknown; text: () => string };

export const readPayload = (data: PushBody | null, origin: string): ReminderPayload => {
  if (data === null) {
    return parseReminderPayload(undefined, origin);
  }
  try {
    return parseReminderPayload(data.json(), origin);
  } catch {
    return textReminderPayload(data.text());
  }
};
