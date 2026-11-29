import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { AiInfrastructureModule } from '../../infrastructure/ai/module';
import { HttpInfrastructureModule } from '../../infrastructure/http/module';
import { PlantNetService } from '../../infrastructure/plant-recognition/plantnet.service';
import { AuthModule } from '../auth/module';
import { SpeciesModule } from '../species/module';
import { UserModule } from '../user/module';
import { DiagnosisJobRepository } from './diagnosis/repository';
import { DiagnosisResolver } from './diagnosis/resolver';
import { SemanticEmbeddingService } from './embedding/service';
import { SharedQuotaRepository } from './quota/repository';
import { CloudIdentificationService } from './job/cloud-identification.service';
import { RecognitionJobOutcomeRepository } from './job/outcome.repository';
import { RecognitionRequestController } from './job/request.controller';
import { RecognitionJobRepository } from './job/repository';
import { RecognitionJobResolver } from './job/resolver';
import { StaleJobSweeper } from './job/stale-sweeper';
import { WorkerChannelController } from './job/worker.controller';
import { WorkerPairingController } from './pairing/pair.controller';
import { WorkerPairingRepository } from './pairing/repository';
import { WorkerPairingResolver } from './pairing/resolver';
import { WorkerPairingService } from './pairing/service';
import { WorkerGuard } from './token/guard';
import { WorkerTokenRepository } from './token/repository';
import { WorkerTokenResolver } from './token/resolver';
import { WorkerTokenService } from './token/service';

// Async recognition via the user's local AI worker: job queue, token-authenticated
// long-poll channel, and the "is a worker online?" signal. FileStorageService is global.
@Module({
  imports: [
    AuthModule,
    HttpModule,
    HttpInfrastructureModule,
    SpeciesModule,
    AiInfrastructureModule,
    UserModule,
  ],
  controllers: [
    RecognitionRequestController,
    WorkerChannelController,
    WorkerPairingController,
  ],
  providers: [
    PlantNetService,
    WorkerTokenService,
    WorkerTokenRepository,
    WorkerTokenResolver,
    WorkerGuard,
    RecognitionJobRepository,
    RecognitionJobOutcomeRepository,
    CloudIdentificationService,
    RecognitionJobResolver,
    StaleJobSweeper,
    DiagnosisJobRepository,
    DiagnosisResolver,
    SemanticEmbeddingService,
    SharedQuotaRepository,
    WorkerPairingService,
    WorkerPairingRepository,
    WorkerPairingResolver,
  ],
  exports: [SemanticEmbeddingService],
})
export class AiWorkerModule {}
