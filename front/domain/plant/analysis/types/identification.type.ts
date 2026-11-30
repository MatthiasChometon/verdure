import type { Ref } from 'vue';
import type { IDENTIFY_FAIL_REASONS } from '../constants';

export type IdentifyMode = 'auto' | 'cloud' | 'local';

export type IdentifyFailReason = (typeof IDENTIFY_FAIL_REASONS)[number];

export type IdentificationDeps = {
  file: Ref<File | undefined>;
  mode: Ref<IdentifyMode>;
  aiOnline: Ref<boolean>;
  checkWorker: () => Promise<void>;
};

export type UsePlantIdentification = {
  busy: Ref<boolean>;
  identifyFailed: Ref<boolean>;
  identifyReason: Ref<IdentifyFailReason | undefined>;
  identifiedSpecies: Ref<string | undefined>;
  resetIdentification: () => void;
  identify: () => Promise<string | undefined>;
};

export type PollResult = {
  species?: string | undefined;
  failReason?: IdentifyFailReason | undefined;
};
