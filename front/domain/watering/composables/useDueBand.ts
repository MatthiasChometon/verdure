import type { ComputedRef, Ref } from 'vue';
import type { PlantsDueQuery } from '#gql';
import type { DueBandMode, DuePlants } from '../types/dueBand.type';
import { dueBandMode } from '../utils/dueBandMode';

type UseDueBand = {
  data: Ref<PlantsDueQuery | undefined>;
  due: ComputedRef<DuePlants>;
  mode: ComputedRef<DueBandMode>;
  refresh: () => Promise<void>;
};

// The plants to water today and what the band shows for them.
export const useDueBand = (): UseDueBand => {
  const { data, status, refresh } = usePlantsDue();
  const due = computed((): DuePlants => data.value?.plantsDue ?? []);

  // The query is lazy (never immediate): kick off the first fetch by hand on mount.
  onMounted(async (): Promise<void> => {
    await refresh();
  });

  const mode = computed((): DueBandMode => dueBandMode(status.value, due.value.length));

  return { data, due, mode, refresh };
};
