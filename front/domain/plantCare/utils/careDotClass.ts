import type { CareStatus } from '../composables/useCareStatus';

export const careDotClass = (status: CareStatus | undefined): string => {
  if (status === undefined) {
    return '';
  }
  if (status.level === 'overdue') {
    return 'bg-red-500';
  }
  if (status.level === 'dueToday') {
    return 'bg-amber-400';
  }
  return 'bg-green-500';
};
