import { Global, Module } from '@nestjs/common';
import { MailService } from './service';
import { transportProvider } from './transport.provider';

@Global()
@Module({
  providers: [transportProvider, MailService],
  exports: [MailService],
})
export class MailInfrastructureModule {}
