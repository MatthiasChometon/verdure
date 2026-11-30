import type { WateringPrefill } from '../types/plantForm.type';

type SpeciesRhythm = { summerDays: number; winterDays: number };

// The species rhythm replaces the intervals; the reference date is only set when
// the user has none yet (`today` is read lazily, only in that case).
export const wateringPrefill = (
  rhythm: SpeciesRhythm,
  lastWateredOn: string | undefined,
  today: () => string,
): WateringPrefill => ({
  summerDays: rhythm.summerDays,
  winterDays: rhythm.winterDays,
  lastWateredOn: lastWateredOn ?? today(),
});
