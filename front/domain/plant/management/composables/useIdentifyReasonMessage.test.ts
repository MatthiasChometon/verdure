import { describe, expect, it } from 'vitest';
import { ref } from 'vue';
import { useIdentifyReasonMessage } from './useIdentifyReasonMessage';

describe('useIdentifyReasonMessage', () => {
  it('maps the daily limit to its message', () => {
    expect(useIdentifyReasonMessage(ref('limit')).value).toBe(
      useNuxtApp().$i18n.t('plant.form.identifyLimit'),
    );
  });

  it('maps a missing configuration to its message', () => {
    expect(useIdentifyReasonMessage(ref('not-configured')).value).toBe(
      useNuxtApp().$i18n.t('plant.form.identifyNotConfigured'),
    );
  });

  it('maps the exhausted quota to its message', () => {
    expect(useIdentifyReasonMessage(ref('quota')).value).toBe(
      useNuxtApp().$i18n.t('plant.form.identifyQuota'),
    );
  });

  it('has no message without a reason', () => {
    expect(useIdentifyReasonMessage(ref()).value).toBeUndefined();
  });
});
