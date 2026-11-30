import {
  BRIGHT,
  DRY,
  HUMID,
  LOW,
  MEDIUM_HUMIDITY,
  MEDIUM_LIGHT,
  SUCCULENT,
} from '../presets';
import type { CareEntry } from '../type';

export const CARE_FOLIAGE: Record<string, CareEntry> = {
  dracaena: {
    light: LOW,
    humidity: MEDIUM_HUMIDITY,
    tip: {
      fr: 'Sensible au fluor : préférez une eau filtrée ou de pluie.',
      en: 'Sensitive to fluoride — prefer filtered or rainwater.',
    },
  },
  sansevieria: {
    light: LOW,
    humidity: DRY,
    tip: {
      fr: 'Supporte l’oubli ; laissez le terreau sécher totalement entre deux arrosages.',
      en: 'Thrives on neglect — let the soil dry out fully between waterings.',
    },
  },
  aloe: { light: BRIGHT, humidity: DRY, tip: SUCCULENT },
  ficus: {
    light: BRIGHT,
    humidity: MEDIUM_HUMIDITY,
    tip: {
      fr: 'N’aime pas être déplacé : il peut perdre ses feuilles au moindre changement.',
      en: 'Dislikes being moved — it may drop leaves after any change.',
    },
  },
  euphorbia: { light: BRIGHT, humidity: DRY, tip: SUCCULENT },
  kalanchoe: {
    light: BRIGHT,
    humidity: DRY,
    tip: {
      fr: 'Refleurit après une série de nuits longues et sombres.',
      en: 'Reblooms after a spell of long, dark nights.',
    },
  },
  hedera: {
    light: MEDIUM_LIGHT,
    humidity: MEDIUM_HUMIDITY,
    tip: {
      fr: 'Aime la fraîcheur ; douchez le feuillage contre les araignées rouges.',
      en: 'Likes cool air — rinse the foliage to fend off spider mites.',
    },
  },
  cyclamen: {
    light: MEDIUM_LIGHT,
    humidity: MEDIUM_HUMIDITY,
    tip: {
      fr: 'Arrosez par le bas et gardez-le au frais pour prolonger la floraison.',
      en: 'Water from below and keep it cool to extend flowering.',
    },
  },
  lilium: {
    light: BRIGHT,
    humidity: MEDIUM_HUMIDITY,
    tip: {
      fr: 'Offrez-lui beaucoup de lumière pendant la floraison, puis laissez le feuillage jaunir.',
      en: 'Give it plenty of light while blooming, then let the foliage yellow off.',
    },
  },
  crassula: { light: BRIGHT, humidity: DRY, tip: SUCCULENT },
  begonia: {
    light: MEDIUM_LIGHT,
    humidity: HUMID,
    tip: {
      fr: 'Évitez de mouiller le feuillage pour prévenir l’oïdium.',
      en: 'Keep water off the leaves to prevent powdery mildew.',
    },
  },
};
