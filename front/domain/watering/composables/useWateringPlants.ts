import type { ComputedRef, Ref } from 'vue';
import type { PlantsQuery } from '#gql';

type UseWateringPlants = {
  plantsData: Ref<PlantsQuery | undefined>;
  plants: ComputedRef<Plant[]>;
  refreshPlants: () => Promise<void>;
};

// The plants the calendar projects its due dates for, scoped to one plant when `scopedId`
// has a value.
export const useWateringPlants = (scopedId: ComputedRef<string | undefined>): UseWateringPlants => {
  const { data: plantsData, refresh: refreshPlants } = useQuery(
    'watering-plants',
    () => GqlPlants({ ...usePlantSort('watering'), limit: 50 }),
    { server: false },
  );
  const plants = computed((): Plant[] => {
    const all = plantsData.value?.plants.items ?? [];
    return scopedId.value === undefined ? all : all.filter((plant) => plant.id === scopedId.value);
  });

  return { plantsData, plants, refreshPlants };
};
