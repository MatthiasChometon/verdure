import { describe, expect, it } from 'vitest';
import { dueBandMode } from './dueBandMode';

describe('dueBandMode', () => {
  it.each([
    ['error', 0, 'error'],
    ['error', 2, 'error'],
    ['success', 2, 'due'],
    ['pending', 2, 'due'],
    ['success', 0, 'empty'],
    ['pending', 0, 'loading'],
    ['idle', 0, 'loading'],
  ])('reads status %s with %i due plant(s) as %s', (status, dueCount, expected) => {
    expect(dueBandMode(status, dueCount)).toBe(expected);
  });
});
