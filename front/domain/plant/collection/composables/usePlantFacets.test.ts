import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import { describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';
import { usePlantFacets } from './usePlantFacets';

const { useQueryMock } = vi.hoisted(() => ({ useQueryMock: vi.fn() }));
mockNuxtImport('useQuery', () => useQueryMock);

describe('usePlantFacets', () => {
  it('falls back to empty facets until the answer comes', () => {
    useQueryMock.mockReturnValue({ data: ref(undefined), refresh: vi.fn() });

    const { facets } = usePlantFacets(ref(''));

    expect(facets.value).toEqual({ genera: [], withImage: 0, withoutImage: 0 });
  });

  it('exposes the facets of the answer and follows the search', () => {
    const facets = { genera: [{ name: 'Ficus', count: 2 }], withImage: 1, withoutImage: 1 };
    useQueryMock.mockReturnValue({ data: ref({ plantFacets: facets }), refresh: vi.fn() });
    const search = ref('fi');

    const result = usePlantFacets(search);

    expect(result.facets.value).toEqual(facets);
    expect(useQueryMock.mock.calls.at(-1)?.[2]).toMatchObject({ watch: [search], server: false });
  });
});
