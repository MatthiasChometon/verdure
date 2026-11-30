import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import { CareType } from '#gql/default';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';
import type { Ref } from 'vue';
import { useCareSchedules } from './useCareSchedules';

const mocks = vi.hoisted(() => ({
  useQueryMock: vi.fn(),
  useMutationMock: vi.fn(),
  setCareSchedule: vi.fn(),
  logCare: vi.fn(),
  removeCareSchedule: vi.fn(),
}));
mockNuxtImport('useQuery', () => mocks.useQueryMock);
mockNuxtImport('useMutation', () => mocks.useMutationMock);
mockNuxtImport('GqlSetCareSchedule', () => mocks.setCareSchedule);
mockNuxtImport('GqlLogCare', () => mocks.logCare);
mockNuxtImport('GqlRemoveCareSchedule', () => mocks.removeCareSchedule);

type Mutation = {
  status: Ref<string>;
  error: Ref<Error | undefined>;
  execute: ReturnType<typeof vi.fn>;
  handler: () => unknown;
};

let reload: ReturnType<typeof vi.fn>;
let mutations: Mutation[];

beforeEach(() => {
  vi.clearAllMocks();
  reload = vi.fn().mockResolvedValue(undefined);
  mutations = [];
  mocks.useQueryMock.mockReturnValue({
    data: ref({ careSchedules: [{ id: 's1', careType: CareType.MISTING, intervalDays: 3 }] }),
    error: ref(undefined),
    refresh: reload,
  });
  // useMutation is called in order: set, log, remove.
  mocks.useMutationMock.mockImplementation((handler: () => unknown) => {
    const mutation: Mutation = {
      status: ref('idle'),
      error: ref<Error | undefined>(undefined),
      execute: vi.fn().mockImplementation(async () => {
        handler();
      }),
      handler,
    };
    mutations.push(mutation);
    return mutation;
  });
});

const mutationAt = (index: number): Mutation => {
  const mutation = mutations[index];
  if (mutation === undefined) {
    throw new Error(`no mutation at ${index}`);
  }
  return mutation;
};

describe('useCareSchedules', () => {
  it('finds the schedule of a care type', () => {
    const { scheduleFor, isLoaded, hasError } = useCareSchedules(ref('p1'));

    expect(scheduleFor(CareType.MISTING)?.id).toBe('s1');
    expect(scheduleFor(CareType.FERTILIZING)).toBeUndefined();
    expect(isLoaded.value).toBe(true);
    expect(hasError.value).toBe(false);
  });

  it('sets a schedule for the plant, then reloads and reports success', async () => {
    const { setSchedule, actionFailed } = useCareSchedules(ref('p1'));

    const ok = await setSchedule(CareType.MISTING, 5);

    expect(ok).toBe(true);
    expect(mocks.setCareSchedule).toHaveBeenCalledWith({
      input: { plantId: 'p1', careType: CareType.MISTING, intervalDays: 5 },
    });
    expect(reload).toHaveBeenCalledTimes(1);
    expect(actionFailed.value).toBe(false);
  });

  it('sends a care done without a date as null (today on the back)', async () => {
    const { logCare } = useCareSchedules(ref('p1'));

    await logCare(CareType.MISTING);

    expect(mocks.logCare).toHaveBeenCalledWith({
      input: { plantId: 'p1', careType: CareType.MISTING, doneOn: null },
    });
  });

  it('removes a schedule for the plant', async () => {
    const { removeSchedule } = useCareSchedules(ref('p1'));

    await removeSchedule(CareType.FERTILIZING);

    expect(mocks.removeCareSchedule).toHaveBeenCalledWith({
      input: { plantId: 'p1', careType: CareType.FERTILIZING },
    });
  });

  it('flags a refused action, reports failure and does not reload', async () => {
    const { logCare, actionFailed } = useCareSchedules(ref('p1'));
    mutationAt(1).error.value = new Error('refused');

    const ok = await logCare(CareType.MISTING, '2026-07-01');

    expect(ok).toBe(false);
    expect(actionFailed.value).toBe(true);
    expect(reload).not.toHaveBeenCalled();
  });

  it('is saving while any of the three mutations is pending', () => {
    const { isSaving } = useCareSchedules(ref('p1'));
    expect(isSaving.value).toBe(false);

    mutationAt(2).status.value = 'pending';

    expect(isSaving.value).toBe(true);
  });
});
