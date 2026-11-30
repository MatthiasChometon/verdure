import type { ComputedRef } from 'vue';
import { careDotClass } from '../utils/careDotClass';
import type { CareStatus } from './useCareStatus';

type UseCareRowStatus = {
  status: ComputedRef<CareStatus | undefined>;
  statusLabel: ComputedRef<string>;
  dotClass: ComputedRef<string>;
};

// How a tracked care routine reads on its row: the status, its wording and its dot colour.
export const useCareRowStatus = (schedule: () => CareSchedule | undefined): UseCareRowStatus => {
  const { t } = useNuxtApp().$i18n;

  const status = computed((): CareStatus | undefined => {
    const current = schedule();
    return current === undefined ? undefined : useCareStatus(current);
  });

  // One literal key per level: the i18n scanner can only check static keys.
  const statusLabel = computed((): string => {
    const current = status.value;
    if (current === undefined) {
      return '';
    }
    const named = { count: current.count };
    const options = { plural: current.count };
    switch (current.level) {
      case 'never':
        return t('plant.care.status.never', named, options);
      case 'overdue':
        return t('plant.care.status.overdue', named, options);
      case 'dueToday':
        return t('plant.care.status.dueToday', named, options);
      case 'upcoming':
        return t('plant.care.status.upcoming', named, options);
    }
  });

  const dotClass = computed((): string => careDotClass(status.value));

  return { status, statusLabel, dotClass };
};
