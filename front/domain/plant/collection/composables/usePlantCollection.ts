// Everything the toolbar, filters and list need — kept out of the page so it
// reads as orchestration only.
export const usePlantCollection = (): UsePlantCollection => {
  const { user } = useAuth();

  const filters = usePlantFilters();
  const { search, debouncedSearch, sortKey, genus, hasImage, petSafe, page, pageSize } = filters;

  const { data, status, error, refresh } = usePlantListQuery(filters);

  const semanticPending = computed((): boolean => data.value?.plants.semanticPending ?? false);
  useSemanticRetry({
    pending: (): boolean => semanticPending.value,
    data,
    resetOn: [debouncedSearch, sortKey],
    refresh,
  });

  const { facets, refreshFacets } = usePlantFacets(debouncedSearch);

  // Plants are private, but the session cookie travels with every request: ask for them as soon
  // as the page mounts, in parallel with the sign-in check, instead of after its answer (one
  // round trip less before the cards). A visitor who is signed out gets a refusal, swallowed
  // here: the sign-in prompt is what the page shows then, and signing in fetches again below.
  const load = (): Promise<unknown> => Promise.all([refresh(), refreshFacets()]);
  onMounted((): void => {
    load().catch((): undefined => undefined);
  });
  watch(user, async (current): Promise<void> => {
    if (current && data.value === undefined) {
      await load();
    }
  });

  // The server already orders by due date, so needs-care plants land on this page;
  // this just re-sorts them within it (overdue → due today → never-watered).
  const { sortByNeedsCare } = useNeedsCareSort();
  const plants = computed((): Plant[] => {
    const items = data.value?.plants.items ?? [];
    return sortKey.value === 'needsCare' ? sortByNeedsCare(items) : items;
  });
  const total = computed((): number => data.value?.plants.total ?? 0);
  const isLoading = computed((): boolean => user.value !== undefined && data.value === undefined);
  const isReloading = computed(
    (): boolean => status.value === 'pending' && data.value !== undefined,
  );
  // Never during a reload: a filter change refetches while `plants` still holds
  // the previous result, so gating on it keeps this reflecting a truly empty state.
  const isEmpty = computed(
    (): boolean =>
      plants.value.length === 0 && !filters.hasActiveFilters.value && !isReloading.value,
  );
  const hasError = computed((): boolean => Boolean(error.value));

  const waterFromList = useWaterFromList(refresh);

  return {
    search,
    sortKey,
    genus,
    hasImage,
    petSafe,
    page,
    pageSize,
    plants,
    total,
    facets,
    aiOnline: filters.aiOnline,
    semanticPending,
    isLoading,
    isReloading,
    isEmpty,
    hasActiveFilters: filters.hasActiveFilters,
    hasError,
    refresh,
    refreshFacets,
    clearFilters: filters.clearFilters,
    waterFromList,
  };
};
