import type { ComputedRef } from 'vue';
import { characterCounter } from '../utils/characterCounter';
import type { CharacterCounter } from '../types/characterCounter.type';
import type { PlantFormFields } from '../types/plantForm.type';

type UsePlantForm = {
  fields: PlantFormFields;
  safety: ReturnType<typeof useSpeciesPrefill>['safety'];
  advicePending: ReturnType<typeof useSpeciesPrefill>['advicePending'];
  nameCounter: ComputedRef<CharacterCounter>;
  descriptionCounter: ComputedRef<CharacterCounter>;
};

export const usePlantForm = (plant: Plant | undefined): UsePlantForm => {
  const { nameMaxLength, descriptionMaxLength } = usePlantConstraints();

  const fields: PlantFormFields = {
    name: ref(plant?.name ?? ''),
    species: ref(plant?.species ?? ''),
    description: ref(plant?.description ?? ''),
    file: ref<File>(),
    summerDays: ref(plant?.wateringIntervalSummerDays ?? undefined),
    winterDays: ref(plant?.wateringIntervalWinterDays ?? undefined),
    lastWateredOn: ref(plant?.lastWateredOn ?? undefined),
  };

  const { safety, advicePending } = useSpeciesPrefill(fields);

  const nameCounter = computed((): CharacterCounter =>
    characterCounter(fields.name.value.length, nameMaxLength),
  );
  const descriptionCounter = computed((): CharacterCounter =>
    characterCounter(fields.description.value.length, descriptionMaxLength),
  );

  return { fields, safety, advicePending, nameCounter, descriptionCounter };
};
