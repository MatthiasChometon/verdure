import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { AI_TIMEOUT_MS } from './constants';
import { AiService } from './service';

@Module({
  imports: [HttpModule.register({ timeout: AI_TIMEOUT_MS })],
  providers: [AiService],
  exports: [AiService],
})
export class AiInfrastructureModule {}
