import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { insertedRow } from '../../infrastructure/database/inserted-row';
import { plant } from '../plant/schema';
import { AiWorkerTestHarness } from './testing/harness';
import { JobKind } from './job/enum';
import { recognitionJob } from './job/schema';
import { graphqlDocument } from '../../infrastructure/testing/graphql-document';

type NextJob = { jobId?: string; image?: string; contentType?: string };
type Job = { identificationJob: { status: string; species: string | null } };

const NEXT_JOB = '/worker/next-job';
const JOB_STATUS =
  'query ($id: ID!) { identificationJob(id: $id) { status species } }';

describe('recognition worker channel (e2e)', () => {
  const harness = new AiWorkerTestHarness();
  let token: string;

  beforeAll(async () => {
    await harness.init();
  });

  afterAll(async () => {
    await harness.close();
  });

  beforeEach(async () => {
    await harness.reset();
    const { createWorkerToken } = await harness.graphql<{
      createWorkerToken: { id: string; token: string };
    }>(
      graphqlDocument('domain/aiWorker/testing/createWorkerToken'),
      harness.aliceToken,
    );
    token = createWorkerToken.token;
  });

  it('marks the user online once its worker phones home', async () => {
    await harness.enqueue(harness.aliceId);

    const before = await harness.graphql<{ aiWorkerOnline: boolean }>(
      '{ aiWorkerOnline }',
      harness.aliceToken,
    );
    expect(before.aiWorkerOnline).toBe(false);

    const claim = await harness.worker('GET', NEXT_JOB, token);
    expect(claim.statusCode).toBe(200);
    expect(claim.json<NextJob>().jobId).toBeTypeOf('string');

    const after = await harness.graphql<{ aiWorkerOnline: boolean }>(
      '{ aiWorkerOnline }',
      harness.aliceToken,
    );
    expect(after.aiWorkerOnline).toBe(true);
  });

  it('runs a job through claim -> result and cleans up the image', async () => {
    const jobId = await harness.enqueue(harness.aliceId, 'photo-1');

    const claimed = (
      await harness.worker('GET', NEXT_JOB, token)
    ).json<NextJob>();
    expect(claimed.jobId).toBe(jobId);
    expect(claimed.image).toBeTypeOf('string');
    expect(claimed.contentType).toBe('image/jpeg');

    const processing = await harness.graphql<Job>(
      JOB_STATUS,
      harness.aliceToken,
      {
        id: jobId,
      },
    );
    expect(processing.identificationJob.status).toBe('PROCESSING');

    const result = await harness.worker(
      'POST',
      `/worker/jobs/${jobId}/result`,
      token,
      {
        species: 'Dionaea muscipula clone',
      },
    );
    expect(result.statusCode).toBe(201);
    expect(result.json()).toEqual({ species: 'Dionaea muscipula' });

    const done = await harness.graphql<Job>(JOB_STATUS, harness.aliceToken, {
      id: jobId,
    });
    expect(done.identificationJob.status).toBe('DONE');
    expect(done.identificationJob.species).toBe('Dionaea muscipula');
    expect(harness.storage.removed).toContain('photo-1');
  });

  it('ignores a late or repeated report for a finished job', async () => {
    const jobId = await harness.enqueue(harness.aliceId, 'photo-2');
    await harness.worker('GET', NEXT_JOB, token);
    await harness.worker('POST', `/worker/jobs/${jobId}/result`, token, {
      species: 'Dionaea muscipula',
    });
    harness.storage.clear();

    await harness.worker('POST', `/worker/jobs/${jobId}/failed`, token);

    const job = await harness.graphql<Job>(JOB_STATUS, harness.aliceToken, {
      id: jobId,
    });
    expect(job.identificationJob).toEqual({
      status: 'DONE',
      species: 'Dionaea muscipula',
    });
    expect(harness.storage.removed).toEqual([]);
  });

  it('removes the photo once when the same result is reported twice', async () => {
    const jobId = await harness.enqueue(harness.aliceId, 'photo-3');
    await harness.worker('GET', NEXT_JOB, token);
    const report = (): Promise<unknown> =>
      harness.worker('POST', `/worker/jobs/${jobId}/result`, token, {
        species: 'Dionaea muscipula',
      });

    await report();
    await report();

    expect(harness.storage.removed).toEqual(['photo-3']);
  });

  it('applies an embedding result once, ignoring a repeat for the finished job', async () => {
    const plantId = await harness.createPlant(harness.aliceId, null);
    const job = insertedRow(
      await harness.database
        .insert(recognitionJob)
        .values({
          userId: harness.aliceId,
          kind: JobKind.EMBED,
          inputText: 'fern',
          plantId,
        })
        .returning({ id: recognitionJob.id }),
    );
    await harness.worker('GET', NEXT_JOB, token);
    const report = (embedding: number[]): Promise<unknown> =>
      harness.worker('POST', `/worker/jobs/${job.id}/embedding`, token, {
        embedding,
      });
    const stored = async (): Promise<number[] | null> =>
      insertedRow(
        await harness.database
          .select({ embedding: plant.embedding })
          .from(plant)
          .where(eq(plant.id, plantId)),
      ).embedding;

    await report([1, 0]);
    await report([0, 1]);

    expect(await stored()).toEqual([1, 0]);
  });

  it('rejects a malformed report instead of storing it', async () => {
    const jobId = await harness.enqueue(harness.aliceId, 'photo-4');
    await harness.worker('GET', NEXT_JOB, token);

    const result = await harness.worker(
      'POST',
      `/worker/jobs/${jobId}/result`,
      token,
      { species: 42 },
    );

    expect(result.statusCode).toBe(400);
  });

  it('rejects an empty embedding instead of storing it', async () => {
    const plantId = await harness.createPlant(harness.aliceId, null);
    const job = insertedRow(
      await harness.database
        .insert(recognitionJob)
        .values({
          userId: harness.aliceId,
          kind: JobKind.EMBED,
          inputText: 'fern',
          plantId,
        })
        .returning({ id: recognitionJob.id }),
    );
    await harness.worker('GET', NEXT_JOB, token);

    const result = await harness.worker(
      'POST',
      `/worker/jobs/${job.id}/embedding`,
      token,
      { embedding: [] },
    );

    expect(result.statusCode).toBe(400);
  });

  it("never hands a user's job to another user's worker", async () => {
    await harness.enqueue(harness.aliceId);
    const { createWorkerToken } = await harness.graphql<{
      createWorkerToken: { token: string };
    }>('mutation { createWorkerToken { token } }', harness.bobToken);

    const claim = await harness.worker(
      'GET',
      NEXT_JOB,
      createWorkerToken.token,
    );
    expect(claim.statusCode).toBe(200);
    expect(claim.json()).toEqual({});
  });

  it('rejects an unknown or revoked token', async () => {
    const unknown = await harness.worker('GET', NEXT_JOB, 'vwk_nope');
    expect(unknown.statusCode).toBe(401);

    const { workerTokens } = await harness.graphql<{
      workerTokens: { id: string }[];
    }>('{ workerTokens { id } }', harness.aliceToken);
    expect(workerTokens).toHaveLength(1);
    await harness.graphql(
      graphqlDocument('domain/aiWorker/testing/revokeWorkerToken'),
      harness.aliceToken,
      { id: workerTokens.at(0)?.id },
    );

    const revoked = await harness.worker('GET', NEXT_JOB, token);
    expect(revoked.statusCode).toBe(401);
  });
});
