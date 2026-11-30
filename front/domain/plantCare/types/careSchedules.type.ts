import type { ComputedRef, Ref } from 'vue';
import type { CareType } from '#gql/default';

export type UseCareSchedules = {
  schedules: ComputedRef<CareSchedule[]>;
  scheduleFor: (type: CareType) => CareSchedule | undefined;
  isLoaded: ComputedRef<boolean>;
  hasError: ComputedRef<boolean>;
  actionFailed: Ref<boolean>;
  isSaving: ComputedRef<boolean>;
  refresh: () => Promise<void>;
  setSchedule: (type: CareType, intervalDays: number) => Promise<boolean>;
  logCare: (type: CareType, doneOn?: string) => Promise<boolean>;
  removeSchedule: (type: CareType) => Promise<boolean>;
};

export type SetScheduleRequest = { type: CareType; intervalDays: number };

export type LogCareRequest = { type: CareType; doneOn: string | undefined };
