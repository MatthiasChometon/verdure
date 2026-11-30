import { describe, expect, it } from 'vitest';
import { careDotClass } from './careDotClass';

describe('careDotClass', () => {
  it.each([
    [undefined, ''],
    [{ level: 'overdue', count: 3 }, 'bg-red-500'],
    [{ level: 'dueToday', count: 0 }, 'bg-amber-400'],
    [{ level: 'upcoming', count: 2 }, 'bg-green-500'],
    [{ level: 'never', count: 0 }, 'bg-green-500'],
  ] as const)('maps %j to %j', (status, expected) => {
    expect(careDotClass(status)).toBe(expected);
  });
});
