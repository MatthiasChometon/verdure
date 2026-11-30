import type { Ref } from 'vue';
import type { PlantsDueQuery } from '#gql';

type UseWaterDuePlant = {
  wateringId: Ref<string | undefined>;
  actionFailed: Ref<boolean>;
  water: (id: string) => Promise<void>;
};

// Waters one due plant optimistically: it leaves the band at once and comes back if the call
// fails; `onWatered` runs after a success.
export const useWaterDuePlant = (
  data: Ref<PlantsDueQuery | undefined>,
  onWatered: () => void,
): UseWaterDuePlant => {
  const wateringId = ref<string>();
  const actionFailed = ref(false);
  const waterId = ref('');
  const { execute: runWater, error: waterError } = useMutation(() =>
    GqlWaterPlant({ input: { plantId: waterId.value } }),
  );

  const water = async (id: string): Promise<void> => {
    actionFailed.value = false;
    wateringId.value = id;
    waterId.value = id;
    // Optimistic: drop it from the band at once; it comes back if the call fails.
    await useOptimisticUpdate(
      data,
      (current) =>
        current === undefined
          ? current
          : { ...current, plantsDue: current.plantsDue.filter((plant) => plant.id !== id) },
      { execute: runWater, error: waterError },
    );
    wateringId.value = undefined;
    if (waterError.value) {
      actionFailed.value = true;
      return;
    }
    onWatered();
  };

  return { wateringId, actionFailed, water };
};
