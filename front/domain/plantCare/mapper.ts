import type {
  CareType,
  LogCareInput,
  RemoveCareScheduleInput,
  SetCareScheduleInput,
} from '#gql/default';
import type { LogCareRequest, SetScheduleRequest } from './types/careSchedules.type';

export const toSetScheduleInput = (
  plantId: string,
  { type, intervalDays }: SetScheduleRequest,
): SetCareScheduleInput => ({ plantId, careType: type, intervalDays });

// GraphQL boundary: no date is sent as null, which means "today" on the back.
export const toLogCareInput = (
  plantId: string,
  { type, doneOn }: LogCareRequest,
): LogCareInput => ({
  plantId,
  careType: type,
  doneOn: doneOn ?? null,
});

export const toRemoveScheduleInput = (
  plantId: string,
  type: CareType,
): RemoveCareScheduleInput => ({
  plantId,
  careType: type,
});
