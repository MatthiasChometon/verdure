import type { Ref } from 'vue';

type UsePlantDialogs = {
  isFormOpen: Ref<boolean>;
  editingPlant: Ref<Plant | undefined>;
  deletingPlant: Ref<Plant | undefined>;
  openCreate: () => void;
  openEdit: (plant: Plant) => void;
};

// Which plant the create/edit form and the delete confirmation currently target.
export const usePlantDialogs = (): UsePlantDialogs => {
  const isFormOpen = ref(false);
  const editingPlant = ref<Plant>();
  const deletingPlant = ref<Plant>();

  const openCreate = (): void => {
    editingPlant.value = undefined;
    isFormOpen.value = true;
  };

  const openEdit = (plant: Plant): void => {
    editingPlant.value = plant;
    isFormOpen.value = true;
  };

  return { isFormOpen, editingPlant, deletingPlant, openCreate, openEdit };
};
