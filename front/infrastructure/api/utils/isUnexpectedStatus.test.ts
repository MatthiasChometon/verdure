import { describe, expect, it } from 'vitest';
import { isUnexpectedStatus } from './isUnexpectedStatus';

describe('isUnexpectedStatus', () => {
  it.each([
    [undefined, true],
    [500, true],
    [503, true],
    [499, false],
    [404, false],
    [409, false],
  ])('answers %s with %s', (status, expected) => {
    expect(isUnexpectedStatus(status)).toBe(expected);
  });
});
