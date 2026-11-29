import type { RawEnvironment } from '../env.type';
import { isBlank, isPort } from '../value';

// A port that is set but not a port only fails later, far from its cause (a mail
// transport on port NaN), so it is refused here.
export const malformedMailPort = (raw: RawEnvironment): string[] =>
  !isBlank(raw.MAIL_PORT) && !isPort(String(raw.MAIL_PORT).trim())
    ? ['MAIL_PORT must be a TCP port']
    : [];
