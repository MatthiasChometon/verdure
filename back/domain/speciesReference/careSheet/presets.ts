import type { Localised } from '../../plant/type';
import { PlantHumidityNeed, PlantLightNeed } from './enum';

export const LOW = PlantLightNeed.LOW;
export const MEDIUM_LIGHT = PlantLightNeed.MEDIUM;
export const BRIGHT = PlantLightNeed.BRIGHT;

export const DRY = PlantHumidityNeed.LOW;
export const MEDIUM_HUMIDITY = PlantHumidityNeed.MEDIUM;
export const HUMID = PlantHumidityNeed.HIGH;

// Tips recur across care archetypes, so name them once and reuse.
export const SUCCULENT: Localised = {
  fr: 'Arrosez peu et laissez le terreau sécher complètement ; craint l’excès d’eau.',
  en: 'Water sparingly and let the mix dry out fully — it hates soggy roots.',
};
export const AROID: Localised = {
  fr: 'Un tuteur mousse et un rempotage annuel encouragent de grandes feuilles.',
  en: 'A moss pole and yearly repotting encourage larger leaves.',
};
export const TRAILING: Localised = {
  fr: 'Tolère la pénombre ; pincez les tiges pour un port plus touffu.',
  en: 'Tolerates low light; pinch the stems for a bushier shape.',
};
export const PRAYER: Localised = {
  fr: 'Ses feuilles se replient la nuit ; préférez une eau douce non calcaire.',
  en: 'Its leaves fold up at night — prefer soft, non-chalky water.',
};
