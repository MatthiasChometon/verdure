import { Controller, Post, Req, UseGuards } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { FastifyRequest } from 'fastify';
import { FileStorageService } from '../../../infrastructure/file-storage/service';
import { ImageUpload } from '../../../infrastructure/http/image-upload';
import { CurrentUser } from '../../auth/currentUser/current-user';
import { AuthGuard } from '../../auth/currentUser/guard';
import { User } from '../../user/model';
import { WorkerTokenRepository } from '../token/repository';
import { CloudIdentificationService } from './cloud-identification.service';
import type { FailReason } from './enum';
import { RecognitionJobOutcomeRepository } from './outcome.repository';
import { RecognitionJobRepository } from './repository';
import { SkipTimeout } from '../../../infrastructure/http/skip-timeout.decorator';

@Controller('uploads')
// Exempt from the global request timeout: a 408 would not stop the work, and
// the caller would resend what the first attempt still commits. Bounded by the upload limit.
@SkipTimeout()
// Rate-limited (ThrottlerModule default: 20/min) to stop a flood of uploads
// spamming the queue and image store.
@UseGuards(AuthGuard, ThrottlerGuard)
export class RecognitionRequestController {
  constructor(
    private readonly jobs: RecognitionJobRepository,
    private readonly outcomes: RecognitionJobOutcomeRepository,
    private readonly storage: FileStorageService,
    private readonly imageUpload: ImageUpload,
    private readonly workers: WorkerTokenRepository,
    private readonly cloud: CloudIdentificationService,
  ) {}

  // `mode`: auto/cloud go to Pl@ntNet (more accurate than the local VLM); local never falls
  // back to cloud (privacy). Either way the app polls identificationJob.
  @Post('request-identification')
  async requestIdentification(
    @CurrentUser() user: User,
    @Req() request: FastifyRequest,
  ): Promise<{ jobId: string }> {
    const mode = this.parseMode(request);
    const image = await this.imageUpload.read(request);
    const imageKey = await this.storage.upload(image.buffer, image.mimetype);
    const jobId = await this.jobs.enqueue(user.id, imageKey);

    if (await this.claimByWorkerIfLocal(mode, user.id)) {
      return { jobId };
    }

    const { species, reason } = await this.cloud.identify(mode, image, user.id);
    if (
      species === undefined &&
      (await this.shouldFallBackToWorker(reason, user.id))
    ) {
      return { jobId };
    }

    await this.finishJob(user.id, jobId, species, reason);
    return { jobId };
  }

  private parseMode(request: FastifyRequest): string {
    return (request.query as { mode?: string }).mode ?? 'auto';
  }

  // Only the explicit "my PC" choice runs on the worker, and only if one is
  // online: it claims the PENDING job and processes it privately.
  private async claimByWorkerIfLocal(
    mode: string,
    userId: string,
  ): Promise<boolean> {
    return mode === 'local' && (await this.workers.isOnline(userId));
  }

  // Cloud blocked but a worker is online: hand it the still-PENDING job instead of failing.
  private async shouldFallBackToWorker(
    reason: FailReason | undefined,
    userId: string,
  ): Promise<boolean> {
    return reason !== undefined && (await this.workers.isOnline(userId));
  }

  private async finishJob(
    userId: string,
    jobId: string,
    species: string | undefined,
    reason: FailReason | undefined,
  ): Promise<void> {
    const spentKey =
      species !== undefined
        ? await this.outcomes.complete(userId, jobId, species)
        : await this.outcomes.fail(userId, jobId, reason);
    // The photo has served its purpose (Pl@ntNet already saw it); drop it.
    if (spentKey !== undefined) {
      await this.storage.remove(spentKey);
    }
  }
}
