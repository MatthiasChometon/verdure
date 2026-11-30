import type { ComputedRef, Ref } from 'vue';

type PlantPageShortcutsOptions = {
  create: () => void;
  focusSearch: () => void;
  // The form and delete dialogs of the page.
  isFormOpen: Ref<boolean>;
  deletingPlant: Ref<Plant | undefined>;
};

type UsePlantPageShortcuts = {
  isHelpOpen: Ref<boolean>;
  isBlocked: ComputedRef<boolean>;
};

// Wires the page shortcuts and tells the list when a dialog is open — hover and
// page shortcuts should stay out of its way.
export const usePlantPageShortcuts = (
  options: PlantPageShortcutsOptions,
): UsePlantPageShortcuts => {
  const { isLoggedIn } = useAuth();
  const { isOpen: isAuthDialogOpen } = useAuthDialog();
  const isHelpOpen = ref(false);

  const isBlocked = computed(
    (): boolean =>
      !isLoggedIn.value ||
      options.isFormOpen.value ||
      options.deletingPlant.value !== undefined ||
      isAuthDialogOpen.value ||
      isHelpOpen.value,
  );

  usePlantShortcuts({
    create: options.create,
    search: options.focusSearch,
    help: (): void => {
      isHelpOpen.value = true;
    },
    blocked: (): boolean => isBlocked.value,
  });

  return { isHelpOpen, isBlocked };
};
