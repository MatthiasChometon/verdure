export const escapeIcsText = (text: string): string =>
  text
    .replaceAll('\\', '\\\\')
    .replaceAll(';', '\\;')
    .replaceAll(',', '\\,')
    .replaceAll('\n', '\\n');

export const toIcsDate = (isoDate: string): string => isoDate.replaceAll('-', '');

export const addDays = (isoDate: string, days: number): string => {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

export const nowIcsStamp = (): string =>
  `${new Date().toISOString().slice(0, 19).replaceAll(/[-:]/g, '')}Z`;

export const recurrenceRule = (reminder: RecurringReminder): string =>
  `RRULE:FREQ=DAILY;INTERVAL=${reminder.intervalDays}`;
