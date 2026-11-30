import {
  BRIGHT,
  DRY,
  HUMID,
  LOW,
  MEDIUM_HUMIDITY,
  MEDIUM_LIGHT,
  PRAYER,
  SUCCULENT,
} from '../presets';
import type { CareEntry } from '../type';

export const CARE_PET_SAFE: Record<string, CareEntry> = {
  chlorophytum: {
    light: MEDIUM_LIGHT,
    humidity: MEDIUM_HUMIDITY,
    tip: {
      fr: 'Produit des plantules faciles à bouturer dans un verre d’eau.',
      en: 'Sends out plantlets that root easily in a glass of water.',
    },
  },
  calathea: { light: MEDIUM_LIGHT, humidity: HUMID, tip: PRAYER },
  goeppertia: { light: MEDIUM_LIGHT, humidity: HUMID, tip: PRAYER },
  maranta: { light: MEDIUM_LIGHT, humidity: HUMID, tip: PRAYER },
  peperomia: {
    light: MEDIUM_LIGHT,
    humidity: MEDIUM_HUMIDITY,
    tip: {
      fr: 'Feuilles charnues qui stockent l’eau : laissez sécher entre deux arrosages.',
      en: 'Fleshy, water-storing leaves — let it dry out between waterings.',
    },
  },
  pilea: {
    light: MEDIUM_LIGHT,
    humidity: MEDIUM_HUMIDITY,
    tip: {
      fr: 'Tournez le pot chaque semaine pour un port bien symétrique.',
      en: 'Rotate the pot each week for even, symmetrical growth.',
    },
  },
  fittonia: {
    light: LOW,
    humidity: HUMID,
    tip: {
      fr: 'Boude dès qu’elle a soif mais revit vite après l’arrosage.',
      en: 'Wilts dramatically when thirsty but bounces back fast once watered.',
    },
  },
  hoya: {
    light: BRIGHT,
    humidity: MEDIUM_HUMIDITY,
    tip: {
      fr: 'Ne coupez pas les tiges florales fanées : elles refleurissent chaque année.',
      en: 'Don’t cut off the spent flower stalks — they rebloom each year.',
    },
  },
  howea: {
    light: LOW,
    humidity: MEDIUM_HUMIDITY,
    tip: {
      fr: 'Palmier tolérant à la pénombre ; craint surtout l’excès d’eau.',
      en: 'A shade-tolerant palm — its main enemy is overwatering.',
    },
  },
  chamaedorea: {
    light: LOW,
    humidity: HUMID,
    tip: {
      fr: 'Douchez le feuillage de temps en temps contre les araignées rouges.',
      en: 'Shower the foliage now and then to keep spider mites away.',
    },
  },
  nephrolepis: {
    light: MEDIUM_LIGHT,
    humidity: HUMID,
    tip: {
      fr: 'Gardez le terreau constamment humide et l’air bien humide.',
      en: 'Keep the soil evenly moist and the air nice and humid.',
    },
  },
  phalaenopsis: {
    light: MEDIUM_LIGHT,
    humidity: MEDIUM_HUMIDITY,
    tip: {
      fr: 'Trempez les racines une fois par semaine, puis laissez bien égoutter.',
      en: 'Soak the roots once a week, then let them drain fully.',
    },
  },
  saintpaulia: {
    light: MEDIUM_LIGHT,
    humidity: MEDIUM_HUMIDITY,
    tip: {
      fr: 'Arrosez par le bas à l’eau tiède, sans mouiller les feuilles.',
      en: 'Water from below with tepid water, keeping the leaves dry.',
    },
  },
  schlumbergera: {
    light: MEDIUM_LIGHT,
    humidity: MEDIUM_HUMIDITY,
    tip: {
      fr: 'Cactus de forêt : il a besoin de plus d’eau qu’un cactus du désert.',
      en: 'A forest cactus — it needs more water than a desert one.',
    },
  },
  echeveria: { light: BRIGHT, humidity: DRY, tip: SUCCULENT },
  haworthia: {
    light: MEDIUM_LIGHT,
    humidity: DRY,
    tip: {
      fr: 'Succulente tolérant la mi-ombre ; arrosez avec parcimonie.',
      en: 'A succulent that tolerates part shade — water it sparingly.',
    },
  },
  beaucarnea: {
    light: BRIGHT,
    humidity: DRY,
    tip: {
      fr: 'Son tronc renflé stocke l’eau : arrosez très rarement.',
      en: 'Its swollen trunk stores water — water very rarely.',
    },
  },
};
