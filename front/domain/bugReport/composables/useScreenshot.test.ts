import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mountSuspended } from '@nuxt/test-utils/runtime';
import { defineComponent, h } from 'vue';
import type { UseScreenshot } from '../types/screenshot.type';

const mountScreenshot = async (): Promise<{
  screenshot: UseScreenshot;
  unmount: () => void;
}> => {
  let screenshot: UseScreenshot | undefined;
  const wrapper = await mountSuspended(
    defineComponent({
      setup() {
        screenshot = useScreenshot();
        return (): ReturnType<typeof h> => h('div');
      },
    }),
  );
  if (screenshot === undefined) throw new Error('composable did not run');
  return { screenshot, unmount: (): void => wrapper.unmount() };
};

describe('the optional bug screenshot', () => {
  const createObjectURL = vi.fn((): string => 'blob:preview');
  const revokeObjectURL = vi.fn();

  beforeEach(() => {
    createObjectURL.mockClear();
    revokeObjectURL.mockClear();
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL, revokeObjectURL }));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows a preview of the picked file', async () => {
    const { screenshot } = await mountScreenshot();
    const file = new File(['x'], 'glitch.png', { type: 'image/png' });

    screenshot.pick(file);

    expect(screenshot.screenshot.value?.name).toBe(file.name);
    expect(screenshot.previewUrl.value).toBe('blob:preview');
  });

  it('releases the previous preview when another file is picked', async () => {
    const { screenshot } = await mountScreenshot();

    screenshot.pick(new File(['a'], 'a.png'));
    screenshot.pick(new File(['b'], 'b.png'));

    expect(revokeObjectURL).toHaveBeenCalledTimes(1);
  });

  it('forgets the file and its preview when removed', async () => {
    const { screenshot } = await mountScreenshot();
    screenshot.pick(new File(['a'], 'a.png'));

    screenshot.remove();

    expect(screenshot.screenshot.value).toBeUndefined();
    expect(screenshot.previewUrl.value).toBeUndefined();
    expect(revokeObjectURL).toHaveBeenCalledTimes(1);
  });

  it('clears the preview when the component unmounts', async () => {
    const { screenshot, unmount } = await mountScreenshot();
    screenshot.pick(new File(['a'], 'a.png'));

    unmount();

    expect(revokeObjectURL).toHaveBeenCalledTimes(1);
  });
});
