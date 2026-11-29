import type { Localised } from '../../plant/type';
import { PlantSafetyLevel } from './enum';

export type SafetyEntry = {
  level: PlantSafetyLevel.SAFE | PlantSafetyLevel.TOXIC;
  note: Localised;
};
