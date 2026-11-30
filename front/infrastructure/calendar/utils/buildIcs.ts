import { addDays, escapeIcsText, nowIcsStamp, recurrenceRule, toIcsDate } from './icsFormat';

// DTEND is exclusive, so a one-day all-day event ends the day after it starts.
export const buildIcs = (reminder: RecurringReminder): string =>
  [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//verdure//reminders//FR',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${crypto.randomUUID()}@verdure`,
    `DTSTAMP:${nowIcsStamp()}`,
    `DTSTART;VALUE=DATE:${toIcsDate(reminder.startDate)}`,
    `DTEND;VALUE=DATE:${toIcsDate(addDays(reminder.startDate, 1))}`,
    recurrenceRule(reminder),
    `SUMMARY:${escapeIcsText(reminder.title)}`,
    `DESCRIPTION:${escapeIcsText(reminder.description)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
