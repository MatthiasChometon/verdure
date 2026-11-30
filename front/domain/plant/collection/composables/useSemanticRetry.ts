import { SEMANTIC_RETRY } from '../constants';

// The worker resolves the semantic vector asynchronously via a job queue — fetch
// the list again a bounded number of times until it lands, resetting the budget on
// a new query.
export const useSemanticRetry = ({
  pending,
  data,
  resetOn,
  refresh,
}: SemanticRetryOptions): void => {
  const { reportError } = useErrorReporting();
  const retries = ref(0);

  watch(resetOn, (): void => {
    retries.value = 0;
  });
  watch(data, (): void => {
    if (!pending() || retries.value >= SEMANTIC_RETRY.maxRetries) {
      return;
    }
    retries.value += 1;
    setTimeout((): void => {
      if (pending()) {
        refresh().catch((error: unknown): void => reportError('plants:semantic-retry', error));
      }
    }, SEMANTIC_RETRY.delayMs);
  });
};
