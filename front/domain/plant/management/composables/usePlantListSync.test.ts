import { describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';
import { usePlantListSync } from './usePlantListSync';

const setup = (
  count: number,
  page: number,
): { list: Parameters<typeof usePlantListSync>[0]; sync: ReturnType<typeof usePlantListSync> } => {
  const list = {
    plants: ref(Array.from({ length: count }, (_, id): Plant => ({ id: String(id) }) as Plant)),
    page: ref(page),
    refresh: vi.fn().mockResolvedValue(undefined),
    refreshFacets: vi.fn().mockResolvedValue(undefined),
  };
  return { list, sync: usePlantListSync(list) };
};

describe('usePlantListSync', () => {
  it('refreshes the list and the facets after a save', async () => {
    const { list, sync } = setup(2, 1);

    await sync.onSaved();

    expect(list.refresh).toHaveBeenCalledTimes(1);
    expect(list.refreshFacets).toHaveBeenCalledTimes(1);
  });

  it('steps back one page when a delete emptied a later page', async () => {
    const { list, sync } = setup(0, 3);

    await sync.onDeleted();

    expect(list.page.value).toBe(2);
    expect(list.refresh).not.toHaveBeenCalled();
    expect(list.refreshFacets).toHaveBeenCalledTimes(1);
  });

  it('reconciles the current page otherwise', async () => {
    const { list, sync } = setup(1, 3);

    await sync.onDeleted();

    expect(list.page.value).toBe(3);
    expect(list.refresh).toHaveBeenCalledTimes(1);
    expect(list.refreshFacets).toHaveBeenCalledTimes(1);
  });
});
