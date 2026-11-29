// The polls a controller holds open, and the waits between two looks at the queue.
// Once stopped (the server is shutting down) the waits end at once, so held polls can
// answer empty instead of querying a database that is about to close.
export class LongPollGate {
  private stopping = false;
  private readonly polls = new Set<Promise<unknown>>();
  private readonly sleepers = new Set<() => void>();

  constructor(private readonly intervalMs: number) {}

  isStopping(): boolean {
    return this.stopping;
  }

  async track<T>(poll: Promise<T>): Promise<T> {
    this.polls.add(poll);
    try {
      return await poll;
    } finally {
      this.polls.delete(poll);
    }
  }

  // The wait between two looks at the queue, cut short by the shutdown.
  sleep(): Promise<void> {
    return new Promise<void>((resolve) => {
      const wake = (): void => {
        clearTimeout(timer);
        this.sleepers.delete(wake);
        resolve();
      };
      const timer = setTimeout(wake, this.intervalMs);
      this.sleepers.add(wake);
    });
  }

  // Held polls end at once (the worker simply reconnects); resolves after the last one answered.
  async stop(): Promise<void> {
    this.stopping = true;
    for (const wake of this.sleepers) {
      wake();
    }
    await Promise.allSettled([...this.polls]);
  }
}
