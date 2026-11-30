import type { DropdownMenuItem } from '@nuxt/ui';
import type { ComputedRef, Ref } from 'vue';
import type { IdentifyMode } from './identification.type';

export type EffectiveEngine = 'local' | 'cloud' | 'offline';

export type UseIdentifyEngine = {
  mode: Ref<IdentifyMode>;
  effectiveEngine: ComputedRef<EffectiveEngine>;
  modeItems: ComputedRef<DropdownMenuItem[]>;
  aiOnline: Ref<boolean>;
  checkWorker: () => Promise<void>;
};
