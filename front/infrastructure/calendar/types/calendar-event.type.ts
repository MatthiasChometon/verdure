export type UseCalendarEvent = {
  buildIcs: (reminder: RecurringReminder) => string;
  icsDataUrl: (reminder: RecurringReminder) => string;
  googleCalendarUrl: (reminder: RecurringReminder) => string;
};
