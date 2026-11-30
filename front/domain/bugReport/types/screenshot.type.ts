import type { Ref } from 'vue';

export type UseScreenshot = {
  screenshot: Ref<File | undefined>;
  previewUrl: Ref<string | undefined>;
  pick: (selected: File | undefined) => void;
  remove: () => void;
};
