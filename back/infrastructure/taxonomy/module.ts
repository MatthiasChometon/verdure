import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { TAXONOMY_TIMEOUT_MS } from './constants';
import { TaxonomyService } from './service';

@Module({
  imports: [HttpModule.register({ timeout: TAXONOMY_TIMEOUT_MS })],
  providers: [TaxonomyService],
  exports: [TaxonomyService],
})
export class TaxonomyInfrastructureModule {}
