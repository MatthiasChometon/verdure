import { addDays, recurrenceRule, toIcsDate } from './icsFormat';

export const googleCalendarUrl = (reminder: RecurringReminder): string => {
  const start = toIcsDate(reminder.startDate);
  const end = toIcsDate(addDays(reminder.startDate, 1));
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: reminder.title,
    dates: `${start}/${end}`,
    details: reminder.description,
    recur: recurrenceRule(reminder),
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};
