import { QUERY_CACHE } from './constants';
import type { CachedVector } from './type';

// A small LRU-ish cache of query text -> vector.
export class QueryEmbeddingCache {
  private readonly entries = new Map<string, CachedVector>();

  read(key: string): number[] | undefined {
    const hit = this.entries.get(key);
    if (hit === undefined) {
      return undefined;
    }
    if (Date.now() - hit.at > QUERY_CACHE.ttlMs) {
      this.entries.delete(key);
      return undefined;
    }
    return hit.vector;
  }

  write(key: string, vector: number[]): void {
    // Bounded: drop the oldest insertion when full (Map keeps insertion order).
    if (this.entries.size >= QUERY_CACHE.maxEntries) {
      for (const oldest of this.entries.keys()) {
        this.entries.delete(oldest);
        break;
      }
    }
    this.entries.set(key, { vector, at: Date.now() });
  }
}
