import 'dotenv/config';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { AppModule } from './app.module';
import { listenPort, validateEnvironment } from './infrastructure/config/env';
import { createAdapter } from './infrastructure/http/adapter';
import {
  listenUnderPassenger,
  underPassenger,
} from './infrastructure/http/passenger';
import { configureApp } from './infrastructure/http/setup';

const bootstrap = async (): Promise<void> => {
  // The .env file is in process.env: dotenv/config, the first import above, loads it
  // before anything else runs. Validated here rather than through
  // ConfigModule so ConfigService keeps reading the live process.env.
  validateEnvironment(process.env, { deployed: underPassenger() });

  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    createAdapter(),
    // Nest aborts the process (SIGABRT) on a boot error unless told not to; the
    // catch below is the single path that logs it and exits 1.
    { abortOnError: false },
  );
  await configureApp(app);
  // Without it SIGTERM skips onModuleDestroy: the database pool stays open.
  // Here only, never in configureApp: the e2e suites close their own app.
  app.enableShutdownHooks();

  if (!underPassenger()) {
    await app.listen(listenPort(process.env), '0.0.0.0');
    return;
  }
  await listenUnderPassenger(app);
};

bootstrap().catch((error: unknown) => {
  new Logger('Bootstrap').error(
    'The server failed to start.',
    error instanceof Error ? error.stack : String(error),
  );
  process.exit(1);
});
