import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { retryTransient, transientAxiosFailure } from '../http/retry';
import type { RetryOptions } from '../http/retry.type';
import {
  GBIF_URL,
  PLANTAE_KEY,
  SEARCH_RETRY,
  SUGGEST_FETCH_LIMIT,
  SUGGEST_MIN_QUERY_LENGTH,
  SWEEP_CONCURRENCY,
  SWEEP_PAGE,
} from './constants';
import {
  plantMatchesOf,
  stripDiacritics,
  uniqueMatchesOf,
} from './species-match';
import { GbifSearchResponse, GbifSuggestion, SpeciesMatch } from './type';

@Injectable()
export class TaxonomyService {
  private readonly logger = new Logger(TaxonomyService.name);

  // Left alone in production; a test pins the jitter and skips the waiting.
  retryOptions: Partial<RetryOptions> = {};

  constructor(private readonly http: HttpService) {}

  // `/species/suggest` does prefix matching (unlike `/species/search`, which is
  // full-text) but spans every kingdom, so we keep only plants.
  async suggest(search: string): Promise<SpeciesMatch[]> {
    const query = search.trim();
    if (query.length < SUGGEST_MIN_QUERY_LENGTH) {
      return [];
    }

    try {
      const { data } = await firstValueFrom(
        this.http.get<GbifSuggestion[]>(`${GBIF_URL}/species/suggest`, {
          params: {
            q: stripDiacritics(query),
            rank: 'SPECIES',
            limit: SUGGEST_FETCH_LIMIT,
          },
        }),
      );
      return plantMatchesOf(data);
    } catch (error) {
      this.logger.warn(
        `Species suggest failed for "${query}": ${String(error)}`,
      );
      return [];
    }
  }

  // GBIF pagination caps at 100k, so page per family (none exceeds that) and
  // process families concurrently.
  async sweepPlantSpecies(
    onBatch: (matches: SpeciesMatch[]) => Promise<void>,
  ): Promise<void> {
    const queue = [...(await this.familyKeys())];
    const worker = async (): Promise<void> => {
      for (;;) {
        const familyKey = queue.shift();
        if (familyKey === undefined) {
          return;
        }
        await this.seedFamily(familyKey, onBatch);
      }
    };
    await Promise.all(
      Array.from({ length: SWEEP_CONCURRENCY }, () => worker()),
    );
  }

  private async search(
    params: Record<string, string>,
  ): Promise<GbifSearchResponse> {
    // A search is a read: asking again has no effect on GBIF.
    const { data } = await retryTransient(
      () =>
        firstValueFrom(
          this.http.get<GbifSearchResponse>(`${GBIF_URL}/species/search`, {
            params,
          }),
        ),
      transientAxiosFailure,
      { ...SEARCH_RETRY, ...this.retryOptions },
    );
    return data;
  }

  private async familyKeys(): Promise<number[]> {
    const keys: number[] = [];
    for (let offset = 0; ; offset += SWEEP_PAGE) {
      const page = await this.search({
        highertaxonKey: String(PLANTAE_KEY),
        rank: 'FAMILY',
        status: 'ACCEPTED',
        limit: String(SWEEP_PAGE),
        offset: String(offset),
      });
      keys.push(...page.results.map((result) => result.key));
      if (page.endOfRecords) {
        return keys;
      }
    }
  }

  private async seedFamily(
    familyKey: number,
    onBatch: (matches: SpeciesMatch[]) => Promise<void>,
  ): Promise<void> {
    for (let offset = 0; ; offset += SWEEP_PAGE) {
      const page = await this.search({
        highertaxonKey: String(familyKey),
        rank: 'SPECIES',
        status: 'ACCEPTED',
        limit: String(SWEEP_PAGE),
        offset: String(offset),
      });

      const matches = uniqueMatchesOf(page.results);
      if (matches.length > 0) {
        await onBatch(matches);
      }

      if (page.endOfRecords) {
        return;
      }
    }
  }
}
