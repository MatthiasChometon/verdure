import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule } from '@nestjs/throttler';
import { BackgroundInfrastructureModule } from './infrastructure/background/module';
import { DatabaseInfrastructureModule } from './infrastructure/database/module';
import { GraphqlInfrastructureModule } from './infrastructure/graphql/module';
import { HealthInfrastructureModule } from './infrastructure/health/module';
import { InterceptorsInfrastructureModule } from './infrastructure/http/interceptors.module';
import { ErrorsInfrastructureModule } from './infrastructure/errors/module';
import { throttlerOptions } from './infrastructure/http/throttler';
import { MailInfrastructureModule } from './infrastructure/mail/module';
import { FileStorageInfrastructureModule } from './infrastructure/file-storage/module';
import { AiWorkerModule } from './domain/aiWorker/module';
import { AuthModule } from './domain/auth/module';
import { BugReportModule } from './domain/bugReport/module';
import { CalendarFeedModule } from './domain/calendarFeed/module';
import { ImprovementRequestModule } from './domain/improvementRequest/module';
import { PlantModule } from './domain/plant/module';
import { PlantCareModule } from './domain/plantCare/module';
import { PlantIdentifyModule } from './domain/plantIdentify/module';
import { PlantJournalModule } from './domain/plantJournal/module';
import { PushSubscriptionModule } from './domain/pushSubscription/module';
import { SpeciesModule } from './domain/species/module';
import { SpeciesReferenceModule } from './domain/speciesReference/module';
import { WateringModule } from './domain/watering/module';
import { WateringReminderModule } from './domain/wateringReminder/module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot(throttlerOptions),
    ScheduleModule.forRoot(),
    ErrorsInfrastructureModule,
    InterceptorsInfrastructureModule,
    BackgroundInfrastructureModule,
    DatabaseInfrastructureModule,
    GraphqlInfrastructureModule,
    HealthInfrastructureModule,
    FileStorageInfrastructureModule,
    MailInfrastructureModule,
    AuthModule,
    CalendarFeedModule,
    PlantModule,
    PlantCareModule,
    PlantIdentifyModule,
    PlantJournalModule,
    PushSubscriptionModule,
    WateringReminderModule,
    SpeciesModule,
    SpeciesReferenceModule,
    WateringModule,
    BugReportModule,
    ImprovementRequestModule,
    AiWorkerModule,
  ],
})
export class AppModule {}
