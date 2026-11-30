import { describe, expect, it } from 'vitest';
import { addDays, escapeIcsText, nowIcsStamp, recurrenceRule, toIcsDate } from './icsFormat';

describe('icsFormat', () => {
  it('escapes backslashes, semicolons, commas and newlines', () => {
    expect(escapeIcsText('a\\b;c,d\ne')).toBe('a\\\\b\\;c\\,d\\ne');
  });

  it('drops the dashes of an ISO date', () => {
    expect(toIcsDate('2026-09-15')).toBe('20260915');
  });

  it('adds days across a month and a year', () => {
    expect(addDays('2026-09-30', 1)).toBe('2026-10-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('stamps the time as a UTC basic-format date-time', () => {
    expect(nowIcsStamp()).toMatch(/^\d{8}T\d{6}Z$/);
  });

  it('repeats daily every interval', () => {
    expect(
      recurrenceRule({ title: '', description: '', startDate: '2026-09-15', intervalDays: 5 }),
    ).toBe('RRULE:FREQ=DAILY;INTERVAL=5');
  });
});
