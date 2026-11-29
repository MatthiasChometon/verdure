import type { Ref } from 'vue';

// A dialog or menu is mounted the first time it is opened, then kept: none of its code runs
// before that. Returns the flag that gates its `v-if`.
export const useMountOnFirstOpen = (isOpen: Ref<boolean>): Ref<boolean> => {
  const hasBeenOpen = ref(isOpen.value);
  watch(isOpen, (open): void => {
    if (open) hasBeenOpen.value = true;
  });
  return hasBeenOpen;
};
