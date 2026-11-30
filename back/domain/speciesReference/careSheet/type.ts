import type { Localised } from '../../plant/type';
import type { PlantHumidityNeed, PlantLightNeed } from './enum';

export type CareEntry = {
  light: PlantLightNeed;
  humidity: PlantHumidityNeed;
  tip: Localised;
};
