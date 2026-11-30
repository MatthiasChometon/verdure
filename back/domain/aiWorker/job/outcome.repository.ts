import { Inject, Injectable } from '@nestjs/common';
import { and, eq, inArray, lt, type SQL } from 'drizzle-orm';
import {
  DATABASE,
  type Database,
} from '../../../infrastructure/database/token';
import { ACTIVE_STATUSES } from './constants';
import { FailReason, JobKind, RecognitionStatus } from './enum';
import { recognitionJob } from './schema';

// How a job ends: result, failure, or swept as stale. The queue side (enqueue, claim,
// read) lives in `RecognitionJobRepository`.
@Injectable()
export class RecognitionJobOutcomeRepository {
  constructor(@Inject(DATABASE) private readonly database: Database) {}

  // Fails the jobs (of one user, or of all) still `processing` since before `staleBefore`: their worker is
  // gone. Resolves to the uploaded photos to drop; a diagnose job's photo belongs to the plant.
  async failStale(staleBefore: Date, userId?: string): Promise<string[]> {
    const failed = await this.database
      .update(recognitionJob)
      .set({ status: RecognitionStatus.FAILED, updatedAt: new Date() })
      .where(
        and(
          userId === undefined ? undefined : eq(recognitionJob.userId, userId),
          eq(recognitionJob.status, RecognitionStatus.PROCESSING),
          lt(recognitionJob.updatedAt, staleBefore),
        ),
      )
      .returning({
        kind: recognitionJob.kind,
        imageKey: recognitionJob.imageKey,
      });
    return failed.flatMap((row) =>
      row.kind === JobKind.IDENTIFY && row.imageKey !== null
        ? [row.imageKey]
        : [],
    );
  }

  // The job, only while it can still take a result: a retried or late report
  // never overwrites a finished job (nor removes its photo twice).
  private openJob(userId: string, id: string): SQL | undefined {
    return and(
      eq(recognitionJob.id, id),
      eq(recognitionJob.userId, userId),
      inArray(recognitionJob.status, ACTIVE_STATUSES),
    );
  }

  // No species = not recognised; scoped by user so a worker only finishes its own jobs.
  // Resolves to the stored image key to drop (undefined when there is none).
  async complete(
    userId: string,
    id: string,
    species?: string,
  ): Promise<string | undefined> {
    const [row] = await this.database
      .update(recognitionJob)
      .set({
        status: RecognitionStatus.DONE,
        species: species ?? null,
        updatedAt: new Date(),
      })
      .where(this.openJob(userId, id))
      .returning({ imageKey: recognitionJob.imageKey });
    return row?.imageKey ?? undefined;
  }

  // Finish an embed job with its vector, returning what the result is for so the
  // caller can route it (a plant embedding, or a cached query embedding).
  async completeEmbedding(
    userId: string,
    id: string,
    embedding: number[],
  ): Promise<{ plantId?: string; inputText?: string } | undefined> {
    const [row] = await this.database
      .update(recognitionJob)
      .set({ status: RecognitionStatus.DONE, embedding, updatedAt: new Date() })
      .where(this.openJob(userId, id))
      .returning({
        plantId: recognitionJob.plantId,
        inputText: recognitionJob.inputText,
      });
    if (row === undefined) {
      return undefined;
    }
    return {
      plantId: row.plantId ?? undefined,
      inputText: row.inputText ?? undefined,
    };
  }

  // Resolves to the stored image key to drop (undefined when there is none).
  async fail(
    userId: string,
    id: string,
    reason?: FailReason,
  ): Promise<string | undefined> {
    const [row] = await this.database
      .update(recognitionJob)
      .set({
        status: RecognitionStatus.FAILED,
        failReason: reason ?? null,
        updatedAt: new Date(),
      })
      .where(this.openJob(userId, id))
      .returning({ imageKey: recognitionJob.imageKey });
    return row?.imageKey ?? undefined;
  }
}
