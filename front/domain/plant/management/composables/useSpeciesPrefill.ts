import { shouldPrefillFromSpecies } from '../utils/shouldPrefillFromSpecies';
import { wateringPrefill } from '../utils/wateringPrefill';
import type { PlantFormFields } from '../types/plantForm.type';

type SpeciesAdvice = ReturnType<typeof useSpeciesAdvice>;

type UseSpeciesPrefill = {
  safety: SpeciesAdvice['safety'];
  advicePending: SpeciesAdvice['pending'];
};

// Identifying a species — or picking one — fills the form: its watering rhythm
// prefilled, its toxicity previewed. Everything stays editable afterwards.
export const useSpeciesPrefill = (
  fields: Pick<PlantFormFields, 'species' | 'summerDays' | 'winterDays' | 'lastWateredOn'>,
): UseSpeciesPrefill => {
  const { species, summerDays, winterDays, lastWateredOn } = fields;
  const { watering, safety, pending: advicePending, load: loadAdvice } = useSpeciesAdvice(species);

  const applyWateringDefaults = (): void => {
    if (watering.value === undefined) {
      return;
    }
    const prefill = wateringPrefill(watering.value, lastWateredOn.value, () =>
      useParisDay().todayIso(),
    );
    summerDays.value = prefill.summerDays;
    winterDays.value = prefill.winterDays;
    lastWateredOn.value = prefill.lastWateredOn;
  };

  const prefillFromSpecies = async (): Promise<void> => {
    await loadAdvice();
    applyWateringDefaults();
  };

  watch(species, async (next: string, previous: string): Promise<void> => {
    if (shouldPrefillFromSpecies(next, previous)) {
      await prefillFromSpecies();
    }
  });

  // Editing an existing plant: preview its toxicity on open without overwriting the
  // intervals the user already saved (the watch only reacts to an actual change).
  onMounted(async (): Promise<void> => {
    if (species.value.trim() !== '') {
      await loadAdvice();
    }
  });

  return { safety, advicePending };
};
