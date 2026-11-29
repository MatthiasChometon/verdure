import fastifyCookie from '@fastify/cookie';
import fastifyMultipart from '@fastify/multipart';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { UPLOAD_LIMIT_BYTES } from './constants';
import { allowedOrigins } from './cors';
import { logResponses } from './request-log.hook';
import { registerSecurityHeaders } from './security-headers';

const enableCors = (app: NestFastifyApplication): void => {
  app.enableCors({
    origin: allowedOrigins(app.get(ConfigService)),
    credentials: true,
    methods: ['GET', 'POST', 'OPTIONS'],
  });
};

// whitelist drops undeclared fields; forbidNonWhitelisted rejects the request
// outright, so a crafted body cannot quietly reach a column it never declared.
const useValidation = (app: NestFastifyApplication): void => {
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
};

// Everything main.ts does to the app, in one place, so the e2e suites drive the
// very same server: a contract test against a differently wired app proves
// nothing about what ships.
export const configureApp = async (
  app: NestFastifyApplication,
): Promise<void> => {
  enableCors(app);
  await registerSecurityHeaders(app);
  useValidation(app);
  logResponses(app.getHttpAdapter().getInstance());
  await app.register(fastifyCookie);
  await app.register(fastifyMultipart, {
    limits: { fileSize: UPLOAD_LIMIT_BYTES },
  });
};
