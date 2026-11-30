import { HttpModule } from '@nestjs/axios';
import { GOOGLE_TIMEOUT_MS } from './constants';

export const googleHttpModule = HttpModule.register({
  timeout: GOOGLE_TIMEOUT_MS,
});
