import { FALLBACK_PAYLOAD } from './constants';
import type { ReminderPayload } from './types/reminderPayload.type';
import { isRecord } from './utils/isRecord';
import { safeAppPath } from './utils/safeAppPath';

export const parseReminderPayload = (raw: unknown, origin: string): ReminderPayload => {
  if (!isRecord(raw)) {
    return FALLBACK_PAYLOAD;
  }
  const { title, body, url } = raw;
  return {
    title: typeof title === 'string' && title !== '' ? title : FALLBACK_PAYLOAD.title,
    body: typeof body === 'string' ? body : FALLBACK_PAYLOAD.body,
    url: safeAppPath(url, origin),
  };
};

// A non-JSON push (unexpected): show its text rather than nothing.
export const textReminderPayload = (text: string): ReminderPayload => ({
  ...FALLBACK_PAYLOAD,
  body: text,
});
