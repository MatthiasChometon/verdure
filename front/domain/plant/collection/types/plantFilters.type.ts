import type { PlantsQuery } from '#gql';
import type { ComputedRef, Ref } from 'vue';

export type UsePlantFilters = {
  search: Ref<string>;
  debouncedSearch: Readonly<Ref<string>>;
  sortKey: Ref<PlantSortKey>;
  genus: Ref<string | undefined>;
  hasImage: Ref<boolean | undefined>;
  petSafe: Ref<boolean | undefined>;
  page: Ref<number>;
  pageSize: number;
  aiOnline: Ref<boolean>;
  hasActiveFilters: ComputedRef<boolean>;
  clearFilters: () => void;
};

export type UsePlantFacets = {
  facets: ComputedRef<PlantFacets>;
  refreshFacets: () => Promise<void>;
};

export type PlantListQuery = {
  data: Ref<PlantsQuery | undefined>;
  status: Ref<string>;
  error: Ref<unknown>;
  refresh: () => Promise<void>;
};

export type SemanticRetryOptions = {
  // True while the back still waits for the worker to embed the query.
  pending: () => boolean;
  // The list answer: each new one may call for another attempt.
  data: Ref<unknown>;
  // Changing one of these starts a fresh budget.
  resetOn: Ref<unknown>[];
  refresh: () => Promise<void>;
};

export type UsePlantCollection = {
  search: Ref<string>;
  sortKey: Ref<PlantSortKey>;
  genus: Ref<string | undefined>;
  hasImage: Ref<boolean | undefined>;
  petSafe: Ref<boolean | undefined>;
  page: Ref<number>;
  pageSize: number;
  plants: ComputedRef<Plant[]>;
  total: ComputedRef<number>;
  facets: ComputedRef<PlantFacets>;
  aiOnline: Ref<boolean>;
  semanticPending: ComputedRef<boolean>;
  isLoading: ComputedRef<boolean>;
  isReloading: ComputedRef<boolean>;
  isEmpty: ComputedRef<boolean>;
  hasActiveFilters: ComputedRef<boolean>;
  hasError: ComputedRef<boolean>;
  refresh: () => Promise<void>;
  refreshFacets: () => Promise<void>;
  clearFilters: () => void;
  waterFromList: (plant: Plant) => Promise<void>;
};
