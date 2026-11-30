import type { PlantFormValues } from '../types/plantForm.type';

export const plantSaveInput = (
  values: PlantFormValues,
  imageKey: string | null,
): {
  name: string;
  species: string;
  description: string | null;
  imageKey: string | null;
  wateringIntervalSummerDays: number | null;
  wateringIntervalWinterDays: number | null;
} => ({
  name: values.name,
  species: values.species,
  description: values.description.trim() || null,
  imageKey,
  // GraphQL boundary: an absent interval is sent as null, which clears it on the back.
  wateringIntervalSummerDays: values.summerDays ?? null,
  wateringIntervalWinterDays: values.winterDays ?? null,
});

// Anchor the watering cycle when tracking is enabled and the reference date
// was set or changed — a no-op edit does not add a spurious watering.
export const shouldAnchorWatering = (
  summerDays: number | undefined,
  lastWateredOn: string | undefined,
  initialLastWateredOn: string | undefined,
): boolean =>
  summerDays !== undefined && lastWateredOn !== undefined && lastWateredOn !== initialLastWateredOn;
