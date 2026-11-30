import { mountSuspended } from '@nuxt/test-utils/runtime';
import { describe, expect, it } from 'vitest';
import { computed, defineComponent, h, ref } from 'vue';
import type { AuthFormLabels, AuthView } from '../types/authForm.type';

const labelsFor = async (
  initial: AuthView,
  hasError: boolean,
  notVerified: boolean,
): Promise<{ labels: AuthFormLabels; view: ReturnType<typeof ref<AuthView>> }> => {
  const view = ref<AuthView>(initial);
  let labels: AuthFormLabels | undefined;
  await mountSuspended(
    defineComponent({
      setup() {
        labels = useAuthFormLabels(
          view,
          computed((): boolean => hasError),
          computed((): boolean => notVerified),
        );
        return (): ReturnType<typeof h> => h('div');
      },
    }),
  );
  if (labels === undefined) throw new Error('composable did not run');
  return { labels, view };
};

describe('the auth form labels', () => {
  it('follows the current view for the title and the submit label', async () => {
    const { labels, view } = await labelsFor('login', false, false);
    const loginTitle = labels.title.value;

    view.value = 'register';

    expect(labels.title.value).not.toBe(loginTitle);
    expect(labels.submitLabel.value).not.toBe('');
  });

  it('shows no error message without an error', async () => {
    const { labels } = await labelsFor('login', false, false);

    expect(labels.errorMessage.value).toBeUndefined();
  });

  it('shows an error message per view when a call failed', async () => {
    const { labels, view } = await labelsFor('login', true, false);
    const messages = new Set<string | undefined>([labels.errorMessage.value]);
    view.value = 'register';
    messages.add(labels.errorMessage.value);
    view.value = 'forgot';
    messages.add(labels.errorMessage.value);

    expect(messages.size).toBe(3);
    expect(messages.has(undefined)).toBe(false);
  });

  it('hides the error message when the email is merely unverified', async () => {
    const { labels } = await labelsFor('login', true, true);

    expect(labels.errorMessage.value).toBeUndefined();
  });
});
