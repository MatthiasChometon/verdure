import type { ComputedRef } from 'vue';
import { plantSaveInput, shouldAnchorWatering } from '../utils/plantSaveInput';
import type { PlantFormFields } from '../types/plantForm.type';

type UsePlantSave = {
  submitting: ComputedRef<boolean>;
  failed: ComputedRef<boolean>;
  save: () => Promise<void>;
};

export const usePlantSave = (plant: Plant | undefined, fields: PlantFormFields): UsePlantSave => {
  const { name, species, description, file, summerDays, winterDays, lastWateredOn } = fields;

  const { upload: uploadImage } = useImageUpload(
    '/uploads/plant-image',
    'plant',
    'plant-image-upload',
  );

  const { status, error, execute } = useMutation(async (): Promise<void> => {
    const imageKey = file.value === undefined ? null : await uploadImage(file.value);
    const base = plantSaveInput(
      {
        name: name.value,
        species: species.value,
        description: description.value,
        summerDays: summerDays.value,
        winterDays: winterDays.value,
      },
      imageKey,
    );

    let plantId: string;
    if (plant === undefined) {
      const { createPlant } = await GqlCreatePlant({ input: base });
      plantId = createPlant.id;
    } else {
      await GqlUpdatePlant({ input: { id: plant.id, ...base } });
      plantId = plant.id;
    }

    if (
      lastWateredOn.value !== undefined &&
      shouldAnchorWatering(summerDays.value, lastWateredOn.value, plant?.lastWateredOn ?? undefined)
    ) {
      await GqlWaterPlant({ input: { plantId, wateredOn: lastWateredOn.value } });
    }
  });

  const submitting = computed((): boolean => status.value === 'pending');
  const failed = computed((): boolean => Boolean(error.value));

  return { submitting, failed, save: execute };
};
