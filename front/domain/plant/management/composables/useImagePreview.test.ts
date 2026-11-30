import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';
import { useImagePreview } from './useImagePreview';

const photo = (name: string): File => new File(['x'], name, { type: 'image/jpeg' });

describe('useImagePreview', () => {
  beforeEach(() => {
    let count = 0;
    URL.createObjectURL = vi.fn((): string => {
      count += 1;
      return `blob:${count}`;
    });
    URL.revokeObjectURL = vi.fn();
  });

  it('starts on the initial image', () => {
    const { previewUrl } = useImagePreview(ref(), 'https://img/initial.jpg');

    expect(previewUrl.value).toBe('https://img/initial.jpg');
  });

  it('previews the picked file and stores it in the model', () => {
    const file = ref<File>();
    const { previewUrl, select } = useImagePreview(file, undefined);
    const picked = photo('a.jpg');

    select(picked);

    expect(file.value?.name).toBe(picked.name);
    expect(previewUrl.value).toBe('blob:1');
  });

  it('revokes the previous object URL when another file is picked', () => {
    const { select } = useImagePreview(ref(), undefined);
    select(photo('a.jpg'));

    select(photo('b.jpg'));

    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:1');
  });
});
