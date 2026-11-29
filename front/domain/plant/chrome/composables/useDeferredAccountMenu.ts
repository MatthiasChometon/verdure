import type { DropdownMenuItem } from '@nuxt/ui';
import type { ComputedRef, Ref } from 'vue';

type UseDeferredAccountMenu = {
  armedAccountItems: ComputedRef<DropdownMenuItem[][]>;
  isAccountMenuMounted: Ref<boolean>;
  isAccountMenuOpenedByClick: Ref<boolean>;
  armAccountMenu: () => void;
  openAccountMenu: () => void;
};

const IDLE_MOUNT_TIMEOUT_MS = 4000;
const NO_IDLE_MOUNT_DELAY_MS = 2000;

// The account menu costs nothing at hydration: its entries are translated once the avatar is
// reached for ("armed"), and the dropdown itself mounts when the browser is idle or at the first
// click, whichever comes first.
export const useDeferredAccountMenu = (): UseDeferredAccountMenu => {
  // The menu entries are translated (and their messages compiled) only once the avatar is reached
  // for: hydration does not pay for a menu nobody has opened yet.
  const isAccountMenuArmed = ref(false);
  // The avatar is a menu once there is more than one thing to do with the account; its admin check
  // is only asked once the menu is armed.
  const { accountItems } = useAccountMenu(isAccountMenuArmed);
  const armAccountMenu = (): void => {
    isAccountMenuArmed.value = true;
  };
  const armedAccountItems = computed((): DropdownMenuItem[][] =>
    isAccountMenuArmed.value ? accountItems.value : [],
  );

  // The menu itself (Nuxt UI dropdown + its runtime) is mounted once the browser is idle, or at the
  // first click when that comes sooner: until then the avatar is a plain button, which opens the menu
  // as it mounts so the first click is never lost.
  const isAccountMenuMounted = ref(false);
  const isAccountMenuOpenedByClick = ref(false);
  const openAccountMenu = (): void => {
    armAccountMenu();
    isAccountMenuOpenedByClick.value = true;
    isAccountMenuMounted.value = true;
  };
  onMounted((): void => {
    const mount = (): void => {
      isAccountMenuMounted.value = true;
    };
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(mount, { timeout: IDLE_MOUNT_TIMEOUT_MS });
    } else {
      setTimeout(mount, NO_IDLE_MOUNT_DELAY_MS);
    }
  });

  return {
    armedAccountItems,
    isAccountMenuMounted,
    isAccountMenuOpenedByClick,
    armAccountMenu,
    openAccountMenu,
  };
};
