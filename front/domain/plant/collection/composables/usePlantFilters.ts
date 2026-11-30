import { PLANT_PAGE_SIZE, SEARCH_DEBOUNCE_MS } from '../constants';

// The query state of the collection: search, filters, sort and page.
export const usePlantFilters = (): UsePlantFilters => {
  const search = ref('');
  const debouncedSearch = refDebounced(search, SEARCH_DEBOUNCE_MS);
  const sortKey = ref<PlantSortKey>('relevance');
  const genus = ref<string>();
  const hasImage = ref<boolean>();
  const petSafe = ref<boolean>();
  const page = ref(1);

  const aiOnline = useSemanticSortDefault(sortKey);

  // Reset to the first page whenever the query changes; declared before the list
  // query so its watcher runs first and the fetch uses offset 0.
  watch([debouncedSearch, sortKey, genus, hasImage, petSafe], (): void => {
    page.value = 1;
  });

  const hasActiveFilters = computed(
    (): boolean =>
      debouncedSearch.value !== '' ||
      genus.value !== undefined ||
      hasImage.value !== undefined ||
      petSafe.value !== undefined,
  );

  const clearFilters = (): void => {
    search.value = '';
    genus.value = undefined;
    hasImage.value = undefined;
    petSafe.value = undefined;
  };

  return {
    search,
    debouncedSearch,
    sortKey,
    genus,
    hasImage,
    petSafe,
    page,
    pageSize: PLANT_PAGE_SIZE,
    aiOnline,
    hasActiveFilters,
    clearFilters,
  };
};
