import type { UseScreenshot } from '../types/screenshot.type';

// An optional screenshot with its preview. A picture of the glitch is often worth more than
// the paragraph describing it, so it is offered — never required.
export const useScreenshot = (): UseScreenshot => {
  const screenshot = ref<File | undefined>();
  const previewUrl = ref<string | undefined>();
  let objectUrl: string | undefined;

  const clearPreview = (): void => {
    if (objectUrl !== undefined) {
      URL.revokeObjectURL(objectUrl);
      objectUrl = undefined;
    }
    previewUrl.value = undefined;
  };

  const pick = (selected: File | undefined): void => {
    clearPreview();
    screenshot.value = selected;
    if (selected !== undefined) {
      objectUrl = URL.createObjectURL(selected);
      previewUrl.value = objectUrl;
    }
  };

  const remove = (): void => {
    clearPreview();
    screenshot.value = undefined;
  };

  onBeforeUnmount(clearPreview);

  return { screenshot, previewUrl, pick, remove };
};
