import {
  AROID,
  BRIGHT,
  DRY,
  HUMID,
  LOW,
  MEDIUM_HUMIDITY,
  MEDIUM_LIGHT,
  TRAILING,
} from '../presets';
import type { CareEntry } from '../type';

export const CARE_AROIDS: Record<string, CareEntry> = {
  monstera: { light: MEDIUM_LIGHT, humidity: HUMID, tip: AROID },
  philodendron: { light: MEDIUM_LIGHT, humidity: HUMID, tip: AROID },
  epipremnum: { light: LOW, humidity: MEDIUM_HUMIDITY, tip: TRAILING },
  scindapsus: { light: LOW, humidity: MEDIUM_HUMIDITY, tip: TRAILING },
  pothos: { light: LOW, humidity: MEDIUM_HUMIDITY, tip: TRAILING },
  dieffenbachia: {
    light: MEDIUM_LIGHT,
    humidity: MEDIUM_HUMIDITY,
    tip: {
      fr: 'Tournez le pot vers la lumière pour garder un port droit.',
      en: 'Turn the pot toward the light to keep it growing upright.',
    },
  },
  aglaonema: {
    light: LOW,
    humidity: MEDIUM_HUMIDITY,
    tip: {
      fr: 'Une des rares plantes qui prospère loin des fenêtres.',
      en: 'One of the few plants that thrives far from a window.',
    },
  },
  alocasia: {
    light: BRIGHT,
    humidity: HUMID,
    tip: {
      fr: 'Aime l’air très humide ; des feuilles qui « pleurent » signalent trop d’eau.',
      en: 'Loves very humid air; weeping leaves mean it has had too much water.',
    },
  },
  colocasia: {
    light: BRIGHT,
    humidity: HUMID,
    tip: {
      fr: 'Grande buveuse en été ; gardez le terreau constamment humide.',
      en: 'A heavy drinker in summer — keep the soil consistently moist.',
    },
  },
  caladium: {
    light: MEDIUM_LIGHT,
    humidity: HUMID,
    tip: {
      fr: 'Entre en dormance l’hiver : réduisez fortement l’arrosage.',
      en: 'Goes dormant in winter — cut back watering sharply.',
    },
  },
  syngonium: { light: MEDIUM_LIGHT, humidity: MEDIUM_HUMIDITY, tip: TRAILING },
  spathiphyllum: {
    light: LOW,
    humidity: HUMID,
    tip: {
      fr: 'Ses feuilles retombent pour signaler la soif, puis se redressent.',
      en: 'Its leaves droop to signal thirst, then perk back up once watered.',
    },
  },
  anthurium: {
    light: MEDIUM_LIGHT,
    humidity: HUMID,
    tip: {
      fr: 'Fleurit presque toute l’année sous une lumière vive indirecte.',
      en: 'Blooms almost year-round in bright, indirect light.',
    },
  },
  zamioculcas: {
    light: LOW,
    humidity: DRY,
    tip: {
      fr: 'Quasi increvable : ses rhizomes stockent l’eau, arrosez rarement.',
      en: 'Nearly indestructible — water-storing rhizomes, so water rarely.',
    },
  },
  schefflera: {
    light: MEDIUM_LIGHT,
    humidity: MEDIUM_HUMIDITY,
    tip: {
      fr: 'Taillez les tiges trop longues pour garder un feuillage dense.',
      en: 'Prune leggy stems to keep the foliage full.',
    },
  },
};
