import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AiWorkerTestHarness } from './testing/harness';
import { workerPairing } from './pairing/schema';
import { graphqlDocument } from '../../infrastructure/testing/graphql-document';

const APPROVE = graphqlDocument('domain/aiWorker/testing/approvePairing');
const DENY = graphqlDocument('domain/aiWorker/testing/denyPairing');

type StartResponse = { code: string; secret: string; verifyUrl: string };

describe('worker pairing (e2e)', () => {
  const harness = new AiWorkerTestHarness();

  beforeAll(async () => {
    await harness.init();
  });

  afterAll(async () => {
    await harness.close();
  });

  beforeEach(async () => {
    await harness.reset();
  });

  const start = async (): Promise<StartResponse> => {
    const response = await harness.worker(
      'POST',
      '/worker/pair/start',
      'none',
      {
        label: 'Home PC',
      },
    );
    return response.json<StartResponse>();
  };

  const poll = (
    secret: string,
  ): Promise<{ status: string; token?: string | null }> =>
    harness
      .worker('POST', '/worker/pair/poll', 'none', { secret })
      .then((response) =>
        response.json<{ status: string; token?: string | null }>(),
      );

  it('pairs hands-free: start → user approves → worker collects a working token', async () => {
    const { code, secret, verifyUrl } = await start();
    expect(code).toHaveLength(8);
    expect(verifyUrl).toContain(`code=${code}`);

    // The worker sees nothing until the user acts.
    expect(await poll(secret)).toEqual({ status: 'pending' });

    // Alice approves the code from the web.
    const approved = await harness.graphql<{ approvePairing: boolean }>(
      APPROVE,
      harness.aliceToken,
      { code },
    );
    expect(approved.approvePairing).toBe(true);

    // The worker collects its token exactly once.
    const collected = await poll(secret);
    expect(collected.status).toBe('approved');
    expect(collected.token).toMatch(/^vwk_/);
    expect((await poll(secret)).token).toBeNull();

    // And the token actually authenticates the worker channel, bound to Alice.
    const nextJob = await harness.worker(
      'GET',
      '/worker/next-job',
      collected.token as string,
    );
    expect(nextJob.statusCode).toBe(200);
  });

  it('reports denied when the user refuses', async () => {
    const { code, secret } = await start();
    await harness.graphql(DENY, harness.aliceToken, { code });
    expect((await poll(secret)).status).toBe('denied');
  });

  it('treats an unknown secret as expired, so the worker re-pairs', async () => {
    expect((await poll('deadbeef')).status).toBe('expired');
  });

  it('rejects a poll without a secret as a bad request', async () => {
    const response = await harness.worker(
      'POST',
      '/worker/pair/poll',
      'none',
      {},
    );

    expect(response.statusCode).toBe(400);
  });

  it('rejects a label that is not a string', async () => {
    const response = await harness.worker(
      'POST',
      '/worker/pair/start',
      'none',
      { label: 42 },
    );

    expect(response.statusCode).toBe(400);
  });

  it('refuses to approve an unknown code', async () => {
    const approved = await harness.graphql<{ approvePairing: boolean }>(
      APPROVE,
      harness.aliceToken,
      { code: 'ZZZZZZZZ' },
    );
    expect(approved.approvePairing).toBe(false);
  });

  it('hands the token to exactly one of several concurrent polls', async () => {
    const { code, secret } = await start();
    await harness.graphql(APPROVE, harness.aliceToken, { code });

    // Hold the pairing row locked while the polls arrive, so they all queue
    // behind the lock instead of racing by luck of timing.
    let release: () => void = () => undefined;
    let locked: () => void = () => undefined;
    const lockAcquired = new Promise<void>((resolve) => (locked = resolve));
    const lockHeld = new Promise<void>((resolve) => (release = resolve));
    const holder = harness.database.transaction(async (tx) => {
      await tx.select().from(workerPairing).for('update');
      locked();
      await lockHeld;
    });
    await lockAcquired;

    const polls = Promise.all(Array.from({ length: 6 }, () => poll(secret)));
    await new Promise((resolve) => setTimeout(resolve, 200));
    release();
    await holder;

    expect((await polls).filter((result) => result.token)).toHaveLength(1);
  });
});
