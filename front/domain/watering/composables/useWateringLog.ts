import type { Ref } from 'vue';
import type { WateringEventsData } from '../types/wateringCalendar.type';

type UseWateringLog = {
  // The last watering added or removed was refused: the optimistic change was rolled back.
  actionFailed: Ref<boolean>;
  logWatering: (day: string, plantId: string, plantName: string) => Promise<void>;
  removeEvent: (id: string) => Promise<void>;
};

// Logs and removes a watering optimistically (shown at once, rolled back if refused), then
// reloads what the change makes stale.
export const useWateringLog = (
  eventsData: Ref<WateringEventsData>,
  reloadAfterLog: () => Promise<void>,
  reloadAfterRemove: () => Promise<void>,
): UseWateringLog => {
  const actionFailed = ref(false);

  const logPlantId = ref('');
  const logDay = ref('');
  const { execute: runLog, error: logError } = useMutation(() =>
    GqlWaterPlant({ input: { plantId: logPlantId.value, wateredOn: logDay.value } }),
  );

  const logWatering = async (day: string, plantId: string, plantName: string): Promise<void> => {
    actionFailed.value = false;
    logPlantId.value = plantId;
    logDay.value = day;
    // Optimistic: show the watering on the day at once, roll back if it fails.
    const ok = await useOptimisticUpdate(
      eventsData,
      (current) =>
        current === undefined
          ? current
          : {
              ...current,
              wateringEvents: [
                ...current.wateringEvents,
                { id: `optimistic-${Date.now()}`, plantId, plantName, wateredOn: day },
              ],
            },
      { execute: runLog, error: logError },
    );
    if (!ok) {
      actionFailed.value = true;
      return;
    }
    // Reconcile the real event id and the recomputed due markers.
    await reloadAfterLog();
  };

  const removeId = ref('');
  const { execute: runRemove, error: removeError } = useMutation(() =>
    GqlDeleteWateringEvent({ id: removeId.value }),
  );

  const removeEvent = async (id: string): Promise<void> => {
    actionFailed.value = false;
    removeId.value = id;
    // Optimistic: drop the watering from the list immediately, restore on failure.
    const ok = await useOptimisticUpdate(
      eventsData,
      (current) =>
        current === undefined
          ? current
          : {
              ...current,
              wateringEvents: current.wateringEvents.filter((event) => event.id !== id),
            },
      { execute: runRemove, error: removeError },
    );
    if (!ok) {
      actionFailed.value = true;
      return;
    }
    await reloadAfterRemove();
  };

  return { actionFailed, logWatering, removeEvent };
};
