import type { ThrottlerModuleOptions } from '@nestjs/throttler';
import { THROTTLE_LIMIT, THROTTLE_TTL_MS } from './constants';
import { clientIp } from './client-ip';
import type { ClientRequest } from './type';

// Abuse guard for the public API, opt-in per route via ThrottlerGuard (uploads,
// worker pairing, auth: tighter limits on their own routes).
export const throttlerOptions: ThrottlerModuleOptions = {
  throttlers: [{ ttl: THROTTLE_TTL_MS, limit: THROTTLE_LIMIT }],
  // The throttler types the request loosely; under Fastify it is a FastifyRequest.
  getTracker: (request: Record<string, unknown>): string =>
    clientIp(request as ClientRequest),
};
