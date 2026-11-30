import type { ComputedRef, Ref } from 'vue';
import type { CareType } from '#gql/default';
import { toLogCareInput, toRemoveScheduleInput, toSetScheduleInput } from '../mapper';
import type { LogCareRequest, SetScheduleRequest } from '../types/careSchedules.type';
import { inputOf } from '../utils/inputOf';

type UseCareScheduleActions = {
  actionFailed: Ref<boolean>;
  isSaving: ComputedRef<boolean>;
  setSchedule: (type: CareType, intervalDays: number) => Promise<boolean>;
  logCare: (type: CareType, doneOn?: string) => Promise<boolean>;
  removeSchedule: (type: CareType) => Promise<boolean>;
};

// Each action reports success so the caller can close its dialog, then reloads so
// due dates stay exact. Errors are the mutations' own reactive refs, never caught by hand.
export const useCareScheduleActions = (
  plantId: Ref<string>,
  reload: () => Promise<void>,
): UseCareScheduleActions => {
  const actionFailed = ref(false);

  const setInput = ref<SetScheduleRequest>();
  const {
    status: setStatus,
    error: setError,
    execute: runSet,
  } = useMutation(() =>
    GqlSetCareSchedule({ input: toSetScheduleInput(plantId.value, inputOf(setInput.value)) }),
  );

  const logInput = ref<LogCareRequest>();
  const {
    status: logStatus,
    error: logError,
    execute: runLog,
  } = useMutation(() =>
    GqlLogCare({ input: toLogCareInput(plantId.value, inputOf(logInput.value)) }),
  );

  const removeInput = ref<CareType>();
  const {
    status: removeStatus,
    error: removeError,
    execute: runRemove,
  } = useMutation(() =>
    GqlRemoveCareSchedule({
      input: toRemoveScheduleInput(plantId.value, inputOf(removeInput.value)),
    }),
  );

  const isSaving = computed(
    (): boolean =>
      setStatus.value === 'pending' ||
      logStatus.value === 'pending' ||
      removeStatus.value === 'pending',
  );

  const runAction = async (
    execute: () => Promise<unknown>,
    failed: Ref<Error | undefined>,
  ): Promise<boolean> => {
    actionFailed.value = false;
    await execute();
    if (failed.value) {
      actionFailed.value = true;
      return false;
    }
    await reload();
    return true;
  };

  const setSchedule = (type: CareType, intervalDays: number): Promise<boolean> => {
    setInput.value = { type, intervalDays };
    return runAction(runSet, setError);
  };

  const logCare = (type: CareType, doneOn?: string): Promise<boolean> => {
    logInput.value = { type, doneOn };
    return runAction(runLog, logError);
  };

  const removeSchedule = (type: CareType): Promise<boolean> => {
    removeInput.value = type;
    return runAction(runRemove, removeError);
  };

  return { actionFailed, isSaving, setSchedule, logCare, removeSchedule };
};
