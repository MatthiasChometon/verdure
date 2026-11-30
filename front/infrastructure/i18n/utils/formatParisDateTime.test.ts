import { describe, expect, it } from 'vitest';
import { formatParisDateTime } from './formatParisDateTime';

describe('the Paris date label', () => {
  it('writes the Paris day and hour of an instant, in the given locale', () => {
    expect(formatParisDateTime('2026-03-01T23:30:00Z', 'fr')).toMatch(/^2 mars.*00:30$/);
  });

  it('follows the locale', () => {
    expect(formatParisDateTime('2026-07-01T10:00:00Z', 'en')).toContain('July 1');
  });
});
