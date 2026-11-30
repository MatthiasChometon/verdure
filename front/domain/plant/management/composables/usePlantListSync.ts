import type { Ref } from 'vue';
import { shouldStepBackPage } from '../utils/shouldStepBackPage';

type PlantListSource = {
  plants: Ref<Plant[]>;
  page: Ref<number>;
  refresh: () => Promise<void>;
  refreshFacets: () => Promise<void>;
};

type UsePlantListSync = {
  onSaved: () => Promise<void>;
  onDeleted: () => Promise<void>;
};

// Reconciles the collection with the server after a save or a delete.
export const usePlantListSync = (list: PlantListSource): UsePlantListSync => {
  const { plants, page, refresh, refreshFacets } = list;

  const onSaved = async (): Promise<void> => {
    await Promise.all([refresh(), refreshFacets()]);
  };

  const onDeleted = async (): Promise<void> => {
    const facetsRefreshed = refreshFacets();
    // The row is already gone (optimistic removal). If that emptied a later page,
    // step back one; otherwise reconcile the current page with the server.
    if (shouldStepBackPage(plants.value.length, page.value)) {
      page.value -= 1;
    } else {
      await refresh();
    }
    await facetsRefreshed;
  };

  return { onSaved, onDeleted };
};
