import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick, ref } from 'vue';
import type { Ref } from 'vue';
import { usePlantFilters } from './usePlantFilters';

const aiOnline = vi.hoisted((): { value: Ref<boolean> | undefined } => ({ value: undefined }));
mockNuxtImport('useAiWorker', () => (): { online: Ref<boolean> | undefined } => ({
  online: aiOnline.value,
}));

describe('usePlantFilters', () => {
  beforeEach(() => {
    aiOnline.value = ref(false);
  });

  it('starts on the first page, sorted by relevance, with no active filter', () => {
    const filters = usePlantFilters();

    expect(filters.page.value).toBe(1);
    expect(filters.pageSize).toBe(12);
    expect(filters.sortKey.value).toBe('relevance');
    expect(filters.hasActiveFilters.value).toBe(false);
  });

  it('goes back to the first page when a filter changes', async () => {
    const filters = usePlantFilters();
    filters.page.value = 3;

    filters.genus.value = 'Ficus';
    await nextTick();

    expect(filters.page.value).toBe(1);
    expect(filters.hasActiveFilters.value).toBe(true);
  });

  it('clears the search and every filter', async () => {
    const filters = usePlantFilters();
    filters.search.value = 'fern';
    filters.genus.value = 'Ficus';
    filters.hasImage.value = true;
    filters.petSafe.value = true;

    filters.clearFilters();

    expect(filters.search.value).toBe('');
    expect(filters.genus.value).toBeUndefined();
    expect(filters.hasImage.value).toBeUndefined();
    expect(filters.petSafe.value).toBeUndefined();
  });

  it('defaults to semantic ranking once a worker is online, then falls back to relevance', async () => {
    const online = ref(false);
    aiOnline.value = online;
    const filters = usePlantFilters();

    online.value = true;
    await nextTick();
    expect(filters.sortKey.value).toBe('semantic');

    online.value = false;
    await nextTick();
    expect(filters.sortKey.value).toBe('relevance');
  });

  it('keeps another sort when the worker drops', async () => {
    const online = ref(true);
    aiOnline.value = online;
    const filters = usePlantFilters();
    filters.sortKey.value = 'nameAsc';

    online.value = false;
    await nextTick();

    expect(filters.sortKey.value).toBe('nameAsc');
  });
});
