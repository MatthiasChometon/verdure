import type { Ref } from 'vue';

export type DiagnosisDeps = {
  plantId: Ref<string>;
  aiOnline: Ref<boolean>;
  checkWorker: () => Promise<void>;
};

export type UsePlantDiagnosis = {
  busy: Ref<boolean>;
  failed: Ref<boolean>;
  offline: Ref<boolean>;
  diagnosis: Ref<string | undefined>;
  reset: () => void;
  diagnose: () => Promise<void>;
};
