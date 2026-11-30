import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';
import { useWaterFromList } from './useWaterFromList';

const { optimisticMock, useMutationMock } = vi.hoisted(() => ({
  optimisticMock: vi.fn(),
  useMutationMock: vi.fn(),
}));
mockNuxtImport('useOptimisticUpdate', () => optimisticMock);
mockNuxtImport('useMutation', () => useMutationMock);

const plant = { id: 'p1', name: 'Monstera' } as Plant;

describe('useWaterFromList', () => {
  beforeEach(() => {
    optimisticMock.mockReset();
    useMutationMock.mockReset().mockReturnValue({ execute: vi.fn(), error: ref(undefined) });
  });

  it('reconciles with the server once the optimistic update held', async () => {
    optimisticMock.mockResolvedValue(true);
    const refresh = vi.fn().mockResolvedValue(undefined);

    await useWaterFromList(refresh)(plant);

    expect(optimisticMock).toHaveBeenCalledTimes(1);
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('does not refresh when the update was rolled back', async () => {
    optimisticMock.mockResolvedValue(false);
    const refresh = vi.fn().mockResolvedValue(undefined);

    await useWaterFromList(refresh)(plant);

    expect(refresh).not.toHaveBeenCalled();
  });
});
