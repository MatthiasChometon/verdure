import type { DueBandMode } from '../types/dueBand.type';

// A parent-driven reload keeps current data in place while refetching, so
// only the very first load (no data yet) shows the skeleton.
export const dueBandMode = (status: string, dueCount: number): DueBandMode => {
  if (status === 'error') return 'error';
  if (dueCount > 0) return 'due';
  if (status === 'success') return 'empty';
  return 'loading';
};
