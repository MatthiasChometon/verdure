import type { Ref } from 'vue';

export type PlantFormFields = {
  name: Ref<string>;
  species: Ref<string>;
  description: Ref<string>;
  file: Ref<File | undefined>;
  summerDays: Ref<number | undefined>;
  winterDays: Ref<number | undefined>;
  lastWateredOn: Ref<string | undefined>;
};

export type PlantFormValues = {
  name: string;
  species: string;
  description: string;
  summerDays: number | undefined;
  winterDays: number | undefined;
};

export type WateringPrefill = {
  summerDays: number;
  winterDays: number;
  lastWateredOn: string;
};
