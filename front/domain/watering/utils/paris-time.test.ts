import { describe, expect, it } from 'vitest';
import { parisOffsetHours } from './paris-time';

const at = (iso: string): number => Date.parse(iso);

describe('parisOffsetHours', () => {
  it.each([
    ['2026-01-15T12:00:00Z', 1],
    ['2026-07-15T12:00:00Z', 2],
    ['2026-12-31T23:59:59Z', 1],
  ])('reads %s as UTC+%i', (instant, expected) => {
    expect(parisOffsetHours(at(instant))).toBe(expected);
  });

  it('switches to summer time at 01:00 UTC on the last Sunday of March', () => {
    expect(parisOffsetHours(at('2026-03-29T00:59:59.999Z'))).toBe(1);
    expect(parisOffsetHours(at('2026-03-29T01:00:00Z'))).toBe(2);
  });

  it('switches back to winter time at 01:00 UTC on the last Sunday of October', () => {
    expect(parisOffsetHours(at('2026-10-25T00:59:59.999Z'))).toBe(2);
    expect(parisOffsetHours(at('2026-10-25T01:00:00Z'))).toBe(1);
  });

  it('finds the last Sunday when the month ends on a Sunday (March 2024)', () => {
    expect(parisOffsetHours(at('2024-03-31T00:59:59Z'))).toBe(1);
    expect(parisOffsetHours(at('2024-03-31T01:00:00Z'))).toBe(2);
  });
});
