import type { ComputedRef, Ref } from 'vue';
import type { CareType } from '#gql/default';

type UseCareScheduleList = {
  schedules: ComputedRef<CareSchedule[]>;
  scheduleFor: (type: CareType) => CareSchedule | undefined;
  isLoaded: ComputedRef<boolean>;
  hasError: ComputedRef<boolean>;
  reload: () => Promise<void>;
};

// The care routines of one plant, loaded by hand on mount and again when the plant changes.
export const useCareScheduleList = (plantId: Ref<string>): UseCareScheduleList => {
  const {
    data,
    error,
    refresh: reload,
  } = useQuery('care-schedules', () => GqlCareSchedules({ plantId: plantId.value }), {
    server: false,
    watch: [plantId],
  });

  const schedules = computed((): CareSchedule[] => data.value?.careSchedules ?? []);
  const scheduleFor = (type: CareType): CareSchedule | undefined =>
    schedules.value.find((schedule) => schedule.careType === type);
  const isLoaded = computed((): boolean => data.value !== undefined);
  const hasError = computed((): boolean => Boolean(error.value));

  onMounted(async (): Promise<void> => {
    await reload();
  });

  return { schedules, scheduleFor, isLoaded, hasError, reload };
};
