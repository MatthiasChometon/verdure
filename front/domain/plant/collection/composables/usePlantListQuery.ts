// The paginated, filtered, sorted list of plants. Client-only: plants are private.
export const usePlantListQuery = (filters: UsePlantFilters): PlantListQuery => {
  const { locale } = useNuxtApp().$i18n;
  const { key: plantsKey } = usePlantsCache();
  const { debouncedSearch, sortKey, genus, hasImage, petSafe, page, pageSize } = filters;

  const { data, status, error, refresh } = useQuery(
    plantsKey,
    () =>
      GqlPlants({
        search: debouncedSearch.value || undefined,
        ...usePlantSort(sortKey.value),
        genus: genus.value,
        hasImage: hasImage.value,
        petSafe: petSafe.value,
        lang: locale.value,
        limit: pageSize,
        offset: (page.value - 1) * pageSize,
      }),
    {
      server: false,
      watch: [debouncedSearch, sortKey, genus, hasImage, petSafe, page, locale],
    },
  );

  return { data, status, error, refresh };
};
