import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { positiveIntegerSetting } from '../../../infrastructure/config/env';
import type { UploadedImage } from '../../../infrastructure/http/type';
import { PlantNetService } from '../../../infrastructure/plant-recognition/plantnet.service';
import { UserRepository } from '../../user/repository';
import { SharedQuotaRepository } from '../quota/repository';
import { DEFAULT_SHARED_DAILY_LIMIT } from './constants';
import { FailReason } from './enum';
import type { CloudOutcome } from './type';

@Injectable()
export class CloudIdentificationService {
  // Daily cap so nobody drains the shared Pl@ntNet quota; users with their own key are exempt.
  private readonly sharedDailyLimit: number;

  constructor(
    private readonly plantNet: PlantNetService,
    private readonly users: UserRepository,
    private readonly quota: SharedQuotaRepository,
    config: ConfigService,
  ) {
    this.sharedDailyLimit = positiveIntegerSetting(
      config,
      'PLANTNET_SHARED_DAILY_LIMIT',
      DEFAULT_SHARED_DAILY_LIMIT,
    );
  }

  // Cloud (auto/cloud) → Pl@ntNet. "local" with no worker just fails (no cloud
  // fallback: the privacy choice holds, the app shows the "connect PC" hint).
  async identify(
    mode: string,
    image: UploadedImage,
    userId: string,
  ): Promise<CloudOutcome> {
    if (mode === 'local') {
      return {};
    }
    const userKey = await this.users.plantnetKeyOf(userId);
    if (userKey === undefined && !this.plantNet.hasSharedKey()) {
      // No cloud key at all (e.g. a fresh dev checkout): tell the user how to
      // enable it rather than pretending the quota is exhausted.
      return { reason: FailReason.NOT_CONFIGURED };
    }
    if (
      userKey === undefined &&
      (await this.quota.bumpToday(userId)) > this.sharedDailyLimit
    ) {
      // Over the shared-key daily cap: don't spend the shared quota. The user
      // can add their own Pl@ntNet key or use their PC.
      return { reason: FailReason.LIMIT };
    }
    const result = await this.plantNet.identify(
      image.buffer,
      image.mimetype,
      userKey,
    );
    // Exhausted quota / rejected key / outage — worth telling the user.
    return {
      species: result.species,
      reason: result.available ? undefined : FailReason.QUOTA,
    };
  }
}
