import type { Ref } from 'vue';

type UseImagePreview = {
  previewUrl: Ref<string | undefined>;
  select: (selected: File | undefined) => void;
};

// Keeps the model file and its preview in step: the object URL of the picked
// photo replaces the initial image, and is revoked when replaced or unmounted.
export const useImagePreview = (
  file: Ref<File | undefined>,
  initialUrl: string | undefined,
): UseImagePreview => {
  const objectUrl = ref<string>();
  const previewUrl = ref(initialUrl);

  const revokeObjectUrl = (): void => {
    if (objectUrl.value !== undefined) {
      URL.revokeObjectURL(objectUrl.value);
      objectUrl.value = undefined;
    }
  };

  const select = (selected: File | undefined): void => {
    file.value = selected;
    revokeObjectUrl();
    if (selected !== undefined) {
      objectUrl.value = URL.createObjectURL(selected);
      previewUrl.value = objectUrl.value;
    }
  };

  onBeforeUnmount(revokeObjectUrl);

  return { previewUrl, select };
};
