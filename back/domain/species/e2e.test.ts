import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { SpeciesTestHarness } from './testing/harness';

describe('Species GraphQL (e2e)', () => {
  const harness = new SpeciesTestHarness();
  beforeAll(() => harness.init());
  afterAll(() => harness.close());
  beforeEach(() => harness.reset());

  it('returns GBIF suggestions and caches them for later', async () => {
    harness.gbif.matches = [
      { key: 1, name: 'Monstera deliciosa' },
      { key: 2, name: 'Monstera adansonii' },
    ];

    expect(await harness.suggest('mon')).toEqual([
      'Monstera deliciosa',
      'Monstera adansonii',
    ]);

    // Now GBIF is silent, but the cache keeps answering.
    harness.gbif.matches = [];
    expect(await harness.suggest('mon')).toEqual([
      'Monstera adansonii',
      'Monstera deliciosa',
    ]);
  });

  it('ignores a search shorter than two characters', async () => {
    harness.gbif.matches = [{ key: 1, name: 'Aloe vera' }];
    expect(await harness.suggest('a')).toEqual([]);
  });

  it('answers from the local index without calling GBIF', async () => {
    await harness.seed('Monstera deliciosa');
    harness.gbif.matches = [{ key: 9, name: 'Not consulted' }];

    expect(await harness.suggest('Monstera')).toEqual(['Monstera deliciosa']);
    expect(harness.gbif.queries).toEqual([]);
  });

  it('rejects a search longer than the allowed length', async () => {
    const response = await harness.suggestResponse('a'.repeat(101));

    expect(response.json<{ errors?: unknown[] }>().errors).toBeDefined();
    expect(harness.gbif.queries).toEqual([]);
  });

  it('rejects an unauthenticated suggestions query', async () => {
    const response = await harness.suggestUnauthenticated('mon');
    const body = response.json<{ errors?: unknown[] }>();
    expect(body.errors).toBeDefined();
  });
});
