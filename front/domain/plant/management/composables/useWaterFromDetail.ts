import type { PlantQuery } from '#gql';
import type { ComputedRef } from 'vue';

// Optimistic: mark the shared detail cache watered today, then reconcile from
// the server; also refreshes the calendar's shared caches for the new drop.
export const useWaterFromDetail = (
  plantId: ComputedRef<string>,
  refresh: () => Promise<void>,
): (() => Promise<void>) => {
  const { data: detailCache } = useNuxtData<PlantQuery>('plant-detail');
  const { execute: runWater, error: waterError } = useMutation(() =>
    GqlWaterPlant({ input: { plantId: plantId.value } }),
  );

  return async (): Promise<void> => {
    const today = useParisDay().todayIso();
    const ok = await useOptimisticUpdate(
      detailCache,
      (current) =>
        current?.plant
          ? { ...current, plant: { ...current.plant, lastWateredOn: today } }
          : current,
      { execute: runWater, error: waterError },
    );
    if (ok) {
      await Promise.all([refresh(), refreshNuxtData(['watering-events-plant', 'watering-plants'])]);
    }
  };
};
