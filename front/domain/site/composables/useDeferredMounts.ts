import type { Ref } from 'vue';

type DeferredMounts = {
  foliageMounted: Ref<boolean>;
  buttonsMounted: Ref<boolean>;
  toasterMounted: Ref<boolean>;
  bugReportMounted: Ref<boolean>;
  improvementMounted: Ref<boolean>;
  plantnetKeyMounted: Ref<boolean>;
  remindersMounted: Ref<boolean>;
  calendarFeedMounted: Ref<boolean>;
};

const FOLIAGE_FALLBACK_DELAY_MS = 15_000;
const FOLIAGE_TRIGGER_EVENTS = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const;

const whenIdle = (callback: () => void): void => {
  if (typeof requestIdleCallback === 'function') {
    requestIdleCallback(callback, { timeout: 1000 });
    return;
  }
  setTimeout(callback, 200);
};

// What the app shell mounts after hydration instead of at startup: decoration, floating buttons,
// the toaster and the dialogs, so none of their code is in the first HTML or the preloaded scripts.
export const useDeferredMounts = (): DeferredMounts => {
  // The floating buttons mount in an idle period of their own, so they never stretch hydration.
  // The animated foliage is only decoration and its first raster is a long task: it mounts on
  // the first interaction (or after 15 s), never while the page is still settling.
  const buttonsMounted = ref(false);
  const foliageMounted = ref(false);

  const mountFoliageOnFirstInteraction = (): void => {
    const mountFoliage = (): void => {
      foliageMounted.value = true;
      clearTimeout(fallback);
      for (const name of FOLIAGE_TRIGGER_EVENTS) window.removeEventListener(name, mountFoliage);
    };
    const fallback = setTimeout(mountFoliage, FOLIAGE_FALLBACK_DELAY_MS);
    for (const name of FOLIAGE_TRIGGER_EVENTS) {
      window.addEventListener(name, mountFoliage, { passive: true });
    }
  };

  onMounted((): void => {
    whenIdle((): void => {
      buttonsMounted.value = true;
    });
    mountFoliageOnFirstInteraction();
  });

  // Nuxt UI's toaster is a provider with its own tree and a theme computation; the app only toasts
  // when the GPU worker flips, so it is mounted the first time a toast is queued, not at startup.
  const toasts = useState<unknown[]>('toasts', () => []);
  const toasterMounted = ref(toasts.value.length > 0);
  watch(
    (): number => toasts.value.length,
    (count): void => {
      if (count > 0) toasterMounted.value = true;
    },
  );

  return {
    foliageMounted,
    buttonsMounted,
    toasterMounted,
    bugReportMounted: useMountOnFirstOpen(useBugReport().isOpen),
    improvementMounted: useMountOnFirstOpen(useImprovement().isOpen),
    plantnetKeyMounted: useMountOnFirstOpen(usePlantnetKey().isOpen),
    remindersMounted: useMountOnFirstOpen(useReminders().isOpen),
    calendarFeedMounted: useMountOnFirstOpen(useCalendarFeed().isOpen),
  };
};
