import type { ReminderPayload } from './types/reminderPayload.type';

export const NOTIFICATION_ICON = '/pwa-192.png';

// One reminder at a time: a new one replaces the last unread.
export const NOTIFICATION_TAG = 'watering-reminder';

export const HOME_PATH = '/';

export const FALLBACK_PAYLOAD: ReminderPayload = { title: 'verdure', body: '', url: HOME_PATH };
