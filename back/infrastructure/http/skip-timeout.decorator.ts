import { SetMetadata } from '@nestjs/common';
import { SKIP_TIMEOUT_KEY } from './constants';

/** For a route whose work is not safe to answer 408 to while it carries on: the
 *  caller would resend and the first attempt would still commit (a photograph
 *  upload). Such a route is bounded by its own limits instead. */
export const SkipTimeout = (): MethodDecorator & ClassDecorator =>
  SetMetadata(SKIP_TIMEOUT_KEY, true);
