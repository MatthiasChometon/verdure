import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick, ref } from 'vue';
import type { Ref } from 'vue';
import { useSemanticRetry } from './useSemanticRetry';

const setup = (): {
  data: Ref<number>;
  query: Ref<string>;
  pending: { value: boolean };
  refresh: ReturnType<typeof vi.fn>;
} => {
  const data = ref(0);
  const query = ref('a');
  const pending = { value: true };
  const refresh = vi.fn().mockResolvedValue(undefined);
  useSemanticRetry({ pending: () => pending.value, data, resetOn: [query], refresh });
  return { data, query, pending, refresh };
};

describe('useSemanticRetry', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('fetches again after the delay while the vector is pending', async () => {
    const { data, refresh } = setup();

    data.value += 1;
    await nextTick();
    expect(refresh).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1200);

    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('does nothing once the vector landed', async () => {
    const { data, pending, refresh } = setup();
    pending.value = false;

    data.value += 1;
    await nextTick();
    await vi.advanceTimersByTimeAsync(5000);

    expect(refresh).not.toHaveBeenCalled();
  });

  it('skips the fetch when the answer arrived in the meantime', async () => {
    const { data, pending, refresh } = setup();

    data.value += 1;
    await nextTick();
    pending.value = false;
    await vi.advanceTimersByTimeAsync(1200);

    expect(refresh).not.toHaveBeenCalled();
  });

  it('stops after 8 attempts, and a new query gives a fresh budget', async () => {
    const { data, query, refresh } = setup();
    for (let attempt = 0; attempt < 10; attempt += 1) {
      data.value += 1;
      await nextTick();
    }
    await vi.advanceTimersByTimeAsync(1200);
    expect(refresh).toHaveBeenCalledTimes(8);

    query.value = 'b';
    await nextTick();
    data.value += 1;
    await nextTick();
    await vi.advanceTimersByTimeAsync(1200);

    expect(refresh).toHaveBeenCalledTimes(9);
  });
});
