import helmet from '@fastify/helmet';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';

// This host serves JSON and images, never a page it wants framed: the
// strictest content policy is also the correct one, and it costs nothing.
export const registerSecurityHeaders = async (
  app: NestFastifyApplication,
): Promise<void> => {
  await app.register(helmet, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'none'"],
        frameAncestors: ["'none'"],
        baseUri: ["'none'"],
        formAction: ["'none'"],
      },
    },
    // cross-origin, not same-site: this same server also serves the plant images
    // under /images, and the front embeds them from another origin (Netlify).
    // same-site would have the browser refuse every one of them.
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    referrerPolicy: { policy: 'no-referrer' },
    // Only meaningful over HTTPS, which the platform terminates for us.
    hsts: { maxAge: 15_552_000, includeSubDomains: true },
  });
};
