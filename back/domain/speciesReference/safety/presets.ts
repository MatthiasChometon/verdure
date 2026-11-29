import type { Localised } from '../../plant/type';
import { PlantSafetyLevel } from './enum';

export const TOXIC = PlantSafetyLevel.TOXIC;
export const SAFE = PlantSafetyLevel.SAFE;

// Reasons recur across many genera, so name them once and reuse.
export const OXALATE: Localised = {
  fr: "Cristaux d'oxalate de calcium : irritation de la bouche si mâchée.",
  en: 'Calcium oxalate crystals — irritates the mouth if chewed.',
};
export const SAP_IRRITANT: Localised = {
  fr: 'Sève irritante pour la peau et le tube digestif des animaux.',
  en: 'Irritant sap, harmful to pets if licked or eaten.',
};
export const NON_TOXIC: Localised = {
  fr: 'Sans danger connu pour les chats, les chiens et les enfants.',
  en: 'No known danger to cats, dogs or children.',
};
