import type { UseCalendarEvent } from '../types/calendar-event.type';
import { buildIcs } from '../utils/buildIcs';
import { googleCalendarUrl } from '../utils/googleCalendarUrl';

// Generates a standalone iCalendar (.ics) file and a Google Calendar quick-add
// link for a single recurring, all-day reminder — no server round-trip, the
// event is built entirely from data the caller already has.
export const useCalendarEvent = (): UseCalendarEvent => {
  // A data: URI rather than a Blob object URL + forced `download`: iOS Safari
  // only opens its native "Add to Calendar" sheet for a plain link it can read
  // the text/calendar type from directly — a forced download saves a raw file
  // to Files instead. Desktop browsers still save it, since they can't render
  // the type either way.
  const icsDataUrl = (reminder: RecurringReminder): string =>
    `data:text/calendar;charset=utf-8,${encodeURIComponent(buildIcs(reminder))}`;

  return { buildIcs, icsDataUrl, googleCalendarUrl };
};
