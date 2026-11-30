import { createServer } from 'node:http';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';

// Phusion Passenger (o2switch shared hosting) sets this global. It ignores the
// port and hands the app its own socket, so under Passenger we route a raw
// http.Server into Fastify instead of letting Nest open its own listener
// (otherwise Passenger never sees a listen() and kills the app after ~90s).
declare const PhusionPassenger: unknown;

export const underPassenger = (): boolean =>
  typeof PhusionPassenger !== 'undefined';

// listen() is never reached through Nest here, so the wiring it would have
// triggered has to be asked for by hand: init() builds the modules, ready()
// settles the Fastify plugin tree registered by configureApp.
export const listenUnderPassenger = async (
  app: NestFastifyApplication,
): Promise<void> => {
  const fastify = app.getHttpAdapter().getInstance();
  await app.init();
  await fastify.ready();
  createServer((request, response) =>
    fastify.routing(request, response),
  ).listen('passenger');
};
