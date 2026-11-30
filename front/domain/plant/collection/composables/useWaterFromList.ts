// Quick-water from a card: optimistic, rolled back if the call fails.
export const useWaterFromList = (
  refresh: () => Promise<void>,
): ((plant: Plant) => Promise<void>) => {
  const { cache: plantsCache, withPlantWateredToday } = usePlantsCache();

  const waterPlantId = ref('');
  const { execute: runWater, error: waterError } = useMutation(() =>
    GqlWaterPlant({ input: { plantId: waterPlantId.value } }),
  );

  return async (plant: Plant): Promise<void> => {
    waterPlantId.value = plant.id;
    // Optimistic: mark it watered today at once, roll back if the call fails.
    const ok = await useOptimisticUpdate(
      plantsCache,
      (current) => withPlantWateredToday(current, plant.id),
      { execute: runWater, error: waterError },
    );
    if (ok) {
      // Reconcile the exact next due date computed server-side.
      await refresh();
    }
  };
};
