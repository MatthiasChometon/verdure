import type { ComputedRef, Ref } from 'vue';

type UsePlantNameSuggestion = {
  suggestingName: ComputedRef<boolean>;
  suggestName: () => Promise<void>;
};

// Suggest a fun nickname (a pun on the species when one is picked) in the user's
// language, guaranteed unique in their collection. Re-clickable for another one.
export const usePlantNameSuggestion = (
  name: Ref<string>,
  species: Ref<string>,
): UsePlantNameSuggestion => {
  const { locale } = useNuxtApp().$i18n;

  const { status, execute } = useQuery(
    'plant-name-suggest',
    async (): Promise<string | undefined> => {
      const result = await GqlSuggestPlantName({
        species: species.value.trim() === '' ? null : species.value,
        lang: locale.value,
      });
      const suggested = result.suggestPlantName ?? undefined;
      if (suggested !== undefined) {
        name.value = suggested;
      }
      return suggested;
    },
  );

  const suggestingName = computed((): boolean => status.value === 'pending');
  const suggestName = async (): Promise<void> => {
    await execute();
  };

  return { suggestingName, suggestName };
};
