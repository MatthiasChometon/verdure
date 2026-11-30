import { describe, expect, it } from 'vitest';
import { scaledSize } from './scaledSize';

describe('scaledSize', () => {
  it('brings the longest side down to the maximum, keeping proportions', () => {
    expect(scaledSize(4000, 3000, 1000)).toEqual({ width: 1000, height: 750 });
    expect(scaledSize(3000, 4000, 1000)).toEqual({ width: 750, height: 1000 });
  });

  it('never enlarges a small image', () => {
    expect(scaledSize(400, 300, 1000)).toEqual({ width: 400, height: 300 });
  });
});
