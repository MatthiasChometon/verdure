import { describe, expect, it, vi } from 'vitest';
import { wateringPrefill } from './wateringPrefill';

const rhythm = { summerDays: 7, winterDays: 14 };

describe('wateringPrefill', () => {
  it('sets the reference date to today when there is none', () => {
    expect(wateringPrefill(rhythm, undefined, () => '2026-11-30')).toEqual({
      summerDays: 7,
      winterDays: 14,
      lastWateredOn: '2026-11-30',
    });
  });

  it('keeps an existing reference date without reading today', () => {
    const today = vi.fn(() => '2026-11-30');

    const prefill = wateringPrefill(rhythm, '2026-11-01', today);

    expect(prefill.lastWateredOn).toBe('2026-11-01');
    expect(today).not.toHaveBeenCalled();
  });
});
