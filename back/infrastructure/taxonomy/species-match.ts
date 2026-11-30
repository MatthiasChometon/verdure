import { SUGGEST_MAX_MATCHES } from './constants';
import type { GbifSearchResult, GbifSuggestion, SpeciesMatch } from './type';

// Scientific names are unaccented Latin, so strip diacritics: a French user
// typing "Rafflésia" still matches "Rafflesia".
export const stripDiacritics = (text: string): string =>
  text.normalize('NFD').replace(/\p{Diacritic}/gu, '');

// `/species/suggest` spans every kingdom, so keep only plants, one match per name.
export const plantMatchesOf = (entries: GbifSuggestion[]): SpeciesMatch[] => {
  const seen = new Set<string>();
  const matches: SpeciesMatch[] = [];
  for (const entry of entries) {
    const name = entry.canonicalName ?? entry.scientificName;
    if (
      entry.kingdom !== 'Plantae' ||
      entry.key === undefined ||
      name === undefined ||
      name === '' ||
      seen.has(name)
    ) {
      continue;
    }
    seen.add(name);
    matches.push({ key: entry.key, name });
    if (matches.length >= SUGGEST_MAX_MATCHES) {
      break;
    }
  }
  return matches;
};

// Dedupe by name within the batch: a single upsert cannot touch a row twice.
export const uniqueMatchesOf = (
  results: GbifSearchResult[],
): SpeciesMatch[] => {
  const byName = new Map<string, SpeciesMatch>();
  for (const result of results) {
    const name = result.canonicalName;
    if (name !== undefined && name !== '' && !byName.has(name)) {
      byName.set(name, { key: result.key, name });
    }
  }
  return [...byName.values()];
};
