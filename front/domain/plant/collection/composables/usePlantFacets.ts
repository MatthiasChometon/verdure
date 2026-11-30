import type { Ref } from 'vue';

const EMPTY_FACETS: PlantFacets = { genera: [], withImage: 0, withoutImage: 0 };

// Facets follow the search (not the genus/photo filters) so every option stays
// selectable with its count.
export const usePlantFacets = (debouncedSearch: Readonly<Ref<string>>): UsePlantFacets => {
  const { data, refresh: refreshFacets } = useQuery(
    'plant-facets',
    () => GqlPlantFacets({ search: debouncedSearch.value || undefined }),
    { server: false, watch: [debouncedSearch], default: () => ({ plantFacets: EMPTY_FACETS }) },
  );
  const facets = computed((): PlantFacets => data.value?.plantFacets ?? EMPTY_FACETS);

  return { facets, refreshFacets };
};
