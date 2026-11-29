import { plant } from '../schema';
import type { PlantEmbeddingRequest } from '../../aiWorker/embedding/type';
import type { PlantRow } from '../type';
import { CreatePlantInput, UpdatePlantInput } from './input';

export const toInsertValues = (
  userId: string,
  input: CreatePlantInput,
): typeof plant.$inferInsert => ({
  userId,
  name: input.name,
  species: input.species,
  description: input.description ?? null,
  imageKey: input.imageKey ?? null,
  wateringIntervalSummerDays: input.wateringIntervalSummerDays ?? null,
  wateringIntervalWinterDays: input.wateringIntervalWinterDays ?? null,
  embedding: null,
});

// Watering intervals follow the null-vs-undefined convention: null disables tracking
// for that season, undefined leaves it as-is.
export const toUpdateValues = (
  input: UpdatePlantInput,
): Partial<typeof plant.$inferInsert> => {
  const values: Partial<typeof plant.$inferInsert> = {
    name: input.name,
    species: input.species,
    description: input.description ?? null,
  };
  if (input.imageKey !== null && input.imageKey !== undefined) {
    values.imageKey = input.imageKey;
  }
  if (input.wateringIntervalSummerDays !== undefined) {
    values.wateringIntervalSummerDays = input.wateringIntervalSummerDays;
  }
  if (input.wateringIntervalWinterDays !== undefined) {
    values.wateringIntervalWinterDays = input.wateringIntervalWinterDays;
  }
  return values;
};

export const toEmbeddingRequest = (
  plantId: string,
  userId: string,
  input: CreatePlantInput | UpdatePlantInput,
): PlantEmbeddingRequest => ({
  plantId,
  userId,
  name: input.name,
  species: input.species,
  description: input.description ?? undefined,
});

// A brand-new plant has no watering event yet.
export const toNewPlantRow = (
  created: typeof plant.$inferSelect,
): PlantRow => ({
  id: created.id,
  name: created.name,
  species: created.species,
  description: created.description,
  imageKey: created.imageKey,
  wateringIntervalSummerDays: created.wateringIntervalSummerDays,
  wateringIntervalWinterDays: created.wateringIntervalWinterDays,
  lastWateredOn: null,
});
