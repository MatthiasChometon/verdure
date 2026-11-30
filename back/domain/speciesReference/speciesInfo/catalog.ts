import { INFO_AROIDS } from './entries/aroids';
import { INFO_FOLIAGE } from './entries/foliage';
import { INFO_PET_SAFE } from './entries/petSafe';
import type { SpeciesInfoEntry } from './type';

// Keyed by lowercase genus (matches the list's genus facet). Anything absent has no
// bio — we never invent a story we have not curated.
export const PLANT_SPECIES_INFO_CATALOG: Record<string, SpeciesInfoEntry> = {
  // Aroids — the bulk of trendy foliage plants.
  ...INFO_AROIDS,
  // Other well-known foliage & flowering plants.
  ...INFO_FOLIAGE,
  // Pet-safe common houseplants.
  ...INFO_PET_SAFE,
};
