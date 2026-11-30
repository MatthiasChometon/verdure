import { Injectable } from '@nestjs/common';
import { BackgroundTasks } from '../../infrastructure/background/service';
import { MailService } from '../../infrastructure/mail/service';
import {
  ANNOUNCE_TIMEOUT_MS,
  DAY_MS,
  HOUR_MS,
  NOTICES_PER_DAY,
  NOTICES_PER_HOUR,
} from './constants';
import type { AnnounceOptions } from './type';

// Announces after the request has answered: the report is saved either way, so
// a slow SMTP server or a failing count never delays or fails it. A failure is
// logged with the caller's label, and one bad address does not stop the round.
@Injectable()
export class AdminAnnouncer {
  constructor(
    private readonly mail: MailService,
    private readonly background: BackgroundTasks,
  ) {}

  announce(options: AnnounceOptions): void {
    this.background.run(
      options.failureLabel,
      () => this.announceRound(options),
      ANNOUNCE_TIMEOUT_MS,
    );
  }

  // Count includes the one just filed, so the 4th of an hour is first to go unannounced.
  private async announceRound(options: AnnounceOptions): Promise<void> {
    const now = Date.now();
    const filedToday = await options.countSince(
      options.reporterId,
      new Date(now - DAY_MS),
    );
    const filedThisHour = await options.countSince(
      options.reporterId,
      new Date(now - HOUR_MS),
    );

    if (filedThisHour > NOTICES_PER_HOUR || filedToday > NOTICES_PER_DAY) {
      options.onSkipped(filedToday);
      return;
    }

    for (const admin of options.recipients) {
      const message = options.buildMessage(admin, filedToday);
      this.background.run(
        options.failureLabel,
        () => this.mail.send(message),
        ANNOUNCE_TIMEOUT_MS,
      );
    }
  }
}
