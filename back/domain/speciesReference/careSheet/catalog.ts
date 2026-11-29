import { CARE_AROIDS } from './entries/aroids';
import { CARE_FOLIAGE } from './entries/foliage';
import { CARE_PET_SAFE } from './entries/petSafe';
import type { CareEntry } from './type';

// Keyed by lowercase genus (matches the list's genus facet). Anything absent has no
// sheet — we never invent care advice we have not curated.
export const PLANT_CARE_CATALOG: Record<string, CareEntry> = {
  // Aroids — the bulk of trendy foliage plants.
  ...CARE_AROIDS,
  // Other well-known foliage & flowering plants.
  ...CARE_FOLIAGE,
  // Pet-safe common houseplants.
  ...CARE_PET_SAFE,
};
