import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ThrottlerGuard } from '@nestjs/throttler';
import { PollPairingInput, StartPairingInput } from './input';
import { WorkerPairingRepository } from './repository';
import type { PairingPoll } from './type';

// Unauthenticated by design (a fresh worker has no token yet); `poll` is safe since it
// only ever reveals data to whoever holds the unguessable secret.
@Controller('worker/pair')
export class WorkerPairingController {
  constructor(
    private readonly pairings: WorkerPairingRepository,
    private readonly config: ConfigService,
  ) {}

  @Post('start')
  @UseGuards(ThrottlerGuard)
  async start(@Body() body: StartPairingInput): Promise<{
    code: string;
    secret: string;
    expiresAt: string;
    verifyUrl: string;
  }> {
    const { code, secret, expiresAt } = await this.pairings.start(body.label);
    const front = this.config
      .getOrThrow<string>('FRONT_URL')
      .replace(/\/$/, '');
    return {
      code,
      secret,
      expiresAt: expiresAt.toISOString(),
      verifyUrl: `${front}/pair?code=${code}`,
    };
  }

  @Post('poll')
  poll(@Body() body: PollPairingInput): Promise<PairingPoll> {
    return this.pairings.poll(body.secret);
  }
}
