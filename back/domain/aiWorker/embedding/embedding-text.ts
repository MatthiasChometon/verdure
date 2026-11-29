import type { PlantEmbeddingText } from './type';

// The text a plant is embedded from: its non-empty parts, in reading order.
export const embeddingTextOf = (plantText: PlantEmbeddingText): string =>
  [plantText.name, plantText.species, plantText.description]
    .filter((part): part is string => part !== undefined && part !== '')
    .join('. ');
