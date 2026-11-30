export type FailureHandlers = {
  /** Tells the session owner that the session ended on the server. */
  expireSession: () => void;
  /** Sends an unexpected failure to monitoring. `source` is what the failure is
   *  known by afterwards (the response, the cause), so it is sent only once. */
  report: (context: string, error: unknown, source: object) => void;
};

export type FailedCallOptions = { method?: string; retry?: number | false } | undefined;
