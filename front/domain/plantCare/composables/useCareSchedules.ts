import type { Ref } from 'vue';
import type { UseCareSchedules } from '../types/careSchedules.type';

// The care routines of a plant and the actions on them.
export const useCareSchedules = (plantId: Ref<string>): UseCareSchedules => {
  const { schedules, scheduleFor, isLoaded, hasError, reload } = useCareScheduleList(plantId);
  const { actionFailed, isSaving, setSchedule, logCare, removeSchedule } = useCareScheduleActions(
    plantId,
    reload,
  );

  return {
    schedules,
    scheduleFor,
    isLoaded,
    hasError,
    actionFailed,
    isSaving,
    refresh: reload,
    setSchedule,
    logCare,
    removeSchedule,
  };
};
