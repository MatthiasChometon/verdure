import type { ComputedRef } from 'vue';

type UsePlantDetail = {
  plant: ComputedRef<PlantDetail | undefined>;
  isLoading: ComputedRef<boolean>;
  hasError: ComputedRef<boolean>;
  isMissing: ComputedRef<boolean>;
  refresh: () => Promise<void>;
};

// The plant detail query, with the page states derived from its status.
export const usePlantDetail = (plantId: ComputedRef<string>): UsePlantDetail => {
  const { locale } = useNuxtApp().$i18n;

  const { data, status, refresh, error } = useQuery(
    'plant-detail',
    () => GqlPlant({ id: plantId.value, lang: locale.value }),
    {
      server: false,
      watch: [plantId, locale],
    },
  );

  const plant = computed((): PlantDetail | undefined => data.value?.plant ?? undefined);
  // `idle` is the instant between auth being ready and the first fetch starting: the skeleton must
  // already be there, or the page is empty for a frame and the footer jumps up then down (CLS).
  const isLoading = computed((): boolean => status.value === 'pending' || status.value === 'idle');
  const hasError = computed((): boolean => Boolean(error.value));
  // Loaded, allowed, but no such plant (deleted, or not the user's).
  const isMissing = computed(
    (): boolean => status.value === 'success' && plant.value === undefined,
  );

  // The query is lazy: fire the first load by hand (the watch only refires on a
  // later id change, e.g. navigating from one plant's page to another's).
  onMounted(async (): Promise<void> => {
    await refresh();
  });

  return { plant, isLoading, hasError, isMissing, refresh };
};
