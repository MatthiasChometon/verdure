import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';
import type { Ref } from 'vue';
import { useWaterDuePlant } from './useWaterDuePlant';

const mocks = vi.hoisted(() => ({ useMutationMock: vi.fn(), waterPlant: vi.fn() }));
mockNuxtImport('useMutation', () => mocks.useMutationMock);
mockNuxtImport('GqlWaterPlant', () => mocks.waterPlant);

type DueData = { plantsDue: { id: string }[] };

let data: Ref<DueData | undefined>;
let error: Ref<Error | undefined>;
let execute: () => Promise<void>;

beforeEach(() => {
  vi.clearAllMocks();
  data = ref<DueData | undefined>({ plantsDue: [{ id: '1' }, { id: '2' }] });
  error = ref<Error | undefined>(undefined);
  execute = (): Promise<void> => Promise.resolve();
  mocks.useMutationMock.mockImplementation((handler: () => unknown) => ({
    execute: async (): Promise<void> => {
      handler();
      await execute();
    },
    error,
  }));
});

describe('useWaterDuePlant', () => {
  it('drops the plant from the band, waters it and reports the watering', async () => {
    const onWatered = vi.fn();
    const { water, wateringId, actionFailed } = useWaterDuePlant(data as Ref<never>, onWatered);

    await water('1');

    expect(mocks.waterPlant).toHaveBeenCalledWith({ input: { plantId: '1' } });
    expect(data.value?.plantsDue.map((plant) => plant.id)).toEqual(['2']);
    expect(wateringId.value).toBeUndefined();
    expect(actionFailed.value).toBe(false);
    expect(onWatered).toHaveBeenCalledTimes(1);
  });

  it('puts the plant back and flags the failure when the call is refused', async () => {
    error.value = new Error('refused');
    const onWatered = vi.fn();
    const { water, actionFailed } = useWaterDuePlant(data as Ref<never>, onWatered);

    await water('1');

    expect(data.value?.plantsDue.map((plant) => plant.id)).toEqual(['1', '2']);
    expect(actionFailed.value).toBe(true);
    expect(onWatered).not.toHaveBeenCalled();
  });
});
