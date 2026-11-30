import { Inject, Injectable } from '@nestjs/common';
import { and, desc, eq, isNull } from 'drizzle-orm';
import { AiService } from '../../../infrastructure/ai/service';
import {
  DATABASE,
  type Database,
} from '../../../infrastructure/database/token';
import { plant } from '../../plant/schema';
import { RecognitionJobRepository } from '../job/repository';
import { WorkerTokenRepository } from '../token/repository';
import { embeddingTextOf } from './embedding-text';
import { QueryEmbeddingCache } from './query-cache';
import type { PlantEmbeddingRequest } from './type';

// Embeds queries and keeps plant embeddings populated: direct AiService when co-located
// (local full-stack), else routed through the job queue (shared hosting, NAT blocks the worker).
@Injectable()
export class SemanticEmbeddingService {
  private readonly queryCache = new QueryEmbeddingCache();

  constructor(
    @Inject(DATABASE) private readonly database: Database,
    private readonly jobs: RecognitionJobRepository,
    private readonly workers: WorkerTokenRepository,
    private readonly ai: AiService,
  ) {}

  // pending:true tells the caller to fall back to keyword ranking and retry later.
  // Neither vector nor pending when there's no worker online and no co-located embedder.
  async resolveQueryEmbedding(
    userId: string,
    text: string,
  ): Promise<{ vector?: number[]; pending: boolean }> {
    const key = text.trim().toLowerCase();
    if (key === '') {
      return { pending: false };
    }

    const cached = this.queryCache.read(key);
    if (cached !== undefined) {
      return { vector: cached, pending: false };
    }

    // Co-located embedder (local full-stack): embed inline and cache it.
    const direct = await this.ai.embed(text);
    if (direct !== undefined) {
      this.queryCache.write(key, direct);
      return { vector: direct, pending: false };
    }

    if (await this.workers.isOnline(userId)) {
      await this.jobs.enqueueQueryEmbedding(userId, text);
      return { pending: true };
    }
    return { pending: false };
  }

  // On a worker's embed result: store it where it belongs — a plant's row, or the
  // query cache — using what the completed job recorded.
  async applyEmbeddingResult(
    userId: string,
    target: { plantId?: string; inputText?: string },
    vector: number[],
  ): Promise<void> {
    if (target.plantId !== undefined) {
      await this.database
        .update(plant)
        .set({ embedding: vector })
        .where(and(eq(plant.id, target.plantId), eq(plant.userId, userId)));
      return;
    }
    if (target.inputText !== undefined) {
      this.queryCache.write(target.inputText.trim().toLowerCase(), vector);
    }
  }

  // Queue a single plant that still has no embedding, so an idle worker's poll
  // steadily backfills the collection. Returns whether one was queued.
  async enqueueBackfill(userId: string): Promise<boolean> {
    const [next] = await this.database
      .select({
        id: plant.id,
        name: plant.name,
        species: plant.species,
        description: plant.description,
      })
      .from(plant)
      .where(and(eq(plant.userId, userId), isNull(plant.embedding)))
      .orderBy(desc(plant.createdAt))
      .limit(1);
    if (next === undefined) {
      return false;
    }
    // False when this plant already has a job in flight — the loop should then
    // wait rather than spin (the job is being processed).
    return this.jobs.enqueuePlantEmbedding(
      userId,
      next.id,
      embeddingTextOf({ ...next, description: next.description ?? undefined }),
    );
  }

  // Queue one plant's (re)embedding — used on create/update when there is no
  // co-located embedder, so the worker keeps it fresh.
  async enqueuePlant(request: PlantEmbeddingRequest): Promise<void> {
    await this.jobs.enqueuePlantEmbedding(
      request.userId,
      request.plantId,
      embeddingTextOf(request),
    );
  }
}
