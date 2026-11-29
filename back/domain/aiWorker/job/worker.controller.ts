import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  OnModuleDestroy,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { positiveIntegerSetting } from '../../../infrastructure/config/env';
import type { FastifyRequest } from 'fastify';
import { FileStorageService } from '../../../infrastructure/file-storage/service';
import { SpeciesReconciler } from '../../species/reconciler';
import { DiagnosisJobRepository } from '../diagnosis/repository';
import { SemanticEmbeddingService } from '../embedding/service';
import { CurrentWorker } from '../token/current-worker';
import { WorkerGuard } from '../token/guard';
import { WorkerTokenRepository } from '../token/repository';
import type { Worker } from '../token/type';
import { WORKER_POLL_DEFAULTS } from './constants';
import {
  SubmitDiagnosisInput,
  SubmitEmbeddingInput,
  SubmitResultInput,
} from './input';
import { SkipTimeout } from '../../../infrastructure/http/skip-timeout.decorator';
import { LongPollGate } from './long-poll';
import { toNextJob } from './next-job.mapper';
import { RecognitionJobOutcomeRepository } from './outcome.repository';
import { RecognitionJobRepository } from './repository';
import { StaleJobSweeper } from './stale-sweeper';
import type { NextJob } from './type';

@Controller('worker')
@UseGuards(WorkerGuard)
export class WorkerChannelController implements OnModuleDestroy {
  private readonly longPollMs: number;
  private readonly gate: LongPollGate;

  constructor(
    private readonly jobs: RecognitionJobRepository,
    private readonly outcomes: RecognitionJobOutcomeRepository,
    private readonly storage: FileStorageService,
    private readonly reconciler: SpeciesReconciler,
    private readonly embedding: SemanticEmbeddingService,
    private readonly tokens: WorkerTokenRepository,
    private readonly diagnoses: DiagnosisJobRepository,
    private readonly sweeper: StaleJobSweeper,
    config: ConfigService,
  ) {
    this.longPollMs = positiveIntegerSetting(
      config,
      'AI_WORKER_LONG_POLL_MS',
      WORKER_POLL_DEFAULTS.holdMs,
    );
    this.gate = new LongPollGate(
      positiveIntegerSetting(
        config,
        'AI_WORKER_POLL_INTERVAL_MS',
        WORKER_POLL_DEFAULTS.intervalMs,
      ),
    );
  }

  // The pool is only ended after the last held poll has answered.
  async onModuleDestroy(): Promise<void> {
    await this.gate.stop();
  }

  // The held connection doubles as a liveness signal: a socket close marks the worker
  // offline immediately, without waiting for the heartbeat window (a plain timeout is not a drop).
  // Exempt from the global request timeout: this long poll is held open on purpose.
  @SkipTimeout()
  @Get('next-job')
  nextJob(
    @CurrentWorker() worker: Worker,
    @Req() request: FastifyRequest,
  ): Promise<NextJob> {
    return this.gate.track(this.holdPoll(worker, request));
  }

  private async holdPoll(
    worker: Worker,
    request: FastifyRequest,
  ): Promise<NextJob> {
    let dropped = false;
    const onClose = (): void => {
      dropped = true;
    };
    request.raw.on('close', onClose);
    try {
      // Jobs of this user that stayed `processing` past the stale threshold lost their worker
      // (a second worker of the same user is protected by the threshold, not by this call).
      await this.sweeper.sweep(worker.userId);
      return await this.waitForJob(worker, () => dropped);
    } finally {
      // Removed before the response's own close fires, so a normal return is
      // never mistaken for a drop.
      request.raw.removeListener('close', onClose);
    }
  }

  private async waitForJob(
    worker: Worker,
    hasDropped: () => boolean,
  ): Promise<NextJob> {
    const deadline = Date.now() + this.longPollMs;
    for (;;) {
      if (this.gate.isStopping()) {
        return {};
      }
      if (hasDropped()) {
        await this.tokens.markOffline(worker.tokenId);
        return {};
      }
      const claimed = await this.jobs.claimNext(worker.userId);
      if (claimed !== undefined) {
        return toNextJob(claimed, this.storage);
      }
      if (Date.now() >= deadline) {
        return {};
      }
      // Real new backfill work -> claim it immediately; otherwise wait.
      if (await this.embedding.enqueueBackfill(worker.userId)) {
        continue;
      }
      await this.gate.sleep();
    }
  }

  // The worker posts its raw guess; the back reconciles it to a canonical
  // species, finishes the job and drops the stored image.
  @Post('jobs/:id/result')
  async submitResult(
    @CurrentWorker() worker: Worker,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() { species }: SubmitResultInput,
  ): Promise<{ species: string | null }> {
    const reconciled = species
      ? await this.reconciler.reconcile(species)
      : undefined;
    const imageKey = await this.outcomes.complete(
      worker.userId,
      id,
      reconciled,
    );
    if (imageKey !== undefined) {
      await this.storage.remove(imageKey);
    }
    // The worker REST contract answers a null species, not an absent field.
    return { species: reconciled ?? null };
  }

  // The worker posts its free-text health assessment; the back stores it and
  // finishes the job. The photo belongs to the plant, so it is kept.
  @Post('jobs/:id/diagnosis')
  @HttpCode(204)
  async submitDiagnosis(
    @CurrentWorker() worker: Worker,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() { diagnosis }: SubmitDiagnosisInput,
  ): Promise<void> {
    await this.diagnoses.complete(worker.userId, id, diagnosis);
  }

  // The worker posts an embed job's vector; the back stores it on the plant (a
  // backfill/save) or in the query cache (a search), per the job's target.
  @Post('jobs/:id/embedding')
  @HttpCode(204)
  async submitEmbedding(
    @CurrentWorker() worker: Worker,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() { embedding }: SubmitEmbeddingInput,
  ): Promise<void> {
    const target = await this.outcomes.completeEmbedding(
      worker.userId,
      id,
      embedding,
    );
    if (target !== undefined) {
      await this.embedding.applyEmbeddingResult(
        worker.userId,
        target,
        embedding,
      );
    }
  }

  @Post('jobs/:id/failed')
  @HttpCode(204)
  async submitFailure(
    @CurrentWorker() worker: Worker,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    const imageKey = await this.outcomes.fail(worker.userId, id);
    if (imageKey !== undefined) {
      await this.storage.remove(imageKey);
    }
  }

  // A diagnose job failed. Same as /failed but the plant keeps its photo, so the
  // worker reports diagnose failures here rather than to /failed.
  @Post('jobs/:id/diagnosis-failed')
  @HttpCode(204)
  async submitDiagnosisFailure(
    @CurrentWorker() worker: Worker,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    await this.diagnoses.fail(worker.userId, id);
  }
}
