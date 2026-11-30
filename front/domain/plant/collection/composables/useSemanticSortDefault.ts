import type { Ref } from 'vue';

// Semantic ranking needs the worker to embed the query — default to it once one
// is online, fall back to relevance when it drops.
export const useSemanticSortDefault = (sortKey: Ref<PlantSortKey>): Ref<boolean> => {
  const { online: aiOnline } = useAiWorker();
  watch(
    aiOnline,
    (online, wasOnline): void => {
      if (online && wasOnline !== true) {
        sortKey.value = 'semantic';
      } else if (!online && sortKey.value === 'semantic') {
        sortKey.value = 'relevance';
      }
    },
    { immediate: true },
  );
  return aiOnline;
};
