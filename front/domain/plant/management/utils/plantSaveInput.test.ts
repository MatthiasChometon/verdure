import { describe, expect, it } from 'vitest';
import { plantSaveInput, shouldAnchorWatering } from './plantSaveInput';

const values = {
  name: 'Fern',
  species: 'Nephrolepis',
  description: '  ',
  summerDays: 7,
  winterDays: undefined,
};

describe('plantSaveInput', () => {
  it('sends absent intervals and a blank description as null', () => {
    expect(plantSaveInput(values, 'key')).toEqual({
      name: 'Fern',
      species: 'Nephrolepis',
      description: null,
      imageKey: 'key',
      wateringIntervalSummerDays: 7,
      wateringIntervalWinterDays: null,
    });
  });
});

describe('shouldAnchorWatering', () => {
  it('anchors when tracking is on and the date changed', () => {
    expect(shouldAnchorWatering(7, '2026-11-30', undefined)).toBe(true);
  });

  it('does not anchor on a no-op edit', () => {
    expect(shouldAnchorWatering(7, '2026-11-30', '2026-11-30')).toBe(false);
  });

  it('does not anchor without a summer interval or a date', () => {
    expect(shouldAnchorWatering(undefined, '2026-11-30', undefined)).toBe(false);
    expect(shouldAnchorWatering(7, undefined, undefined)).toBe(false);
  });
});
