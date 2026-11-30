import { CareType } from '#gql/default';
import { describe, expect, it } from 'vitest';
import { toLogCareInput, toRemoveScheduleInput, toSetScheduleInput } from './mapper';

describe('care mutation inputs', () => {
  it('maps a schedule request to the set input', () => {
    expect(toSetScheduleInput('p1', { type: CareType.MISTING, intervalDays: 3 })).toEqual({
      plantId: 'p1',
      careType: CareType.MISTING,
      intervalDays: 3,
    });
  });

  it('sends the day a care was done', () => {
    expect(toLogCareInput('p1', { type: CareType.MISTING, doneOn: '2026-07-01' })).toEqual({
      plantId: 'p1',
      careType: CareType.MISTING,
      doneOn: '2026-07-01',
    });
  });

  it('sends no date as null, which means today on the back', () => {
    expect(toLogCareInput('p1', { type: CareType.MISTING, doneOn: undefined }).doneOn).toBeNull();
  });

  it('maps a removal to the remove input', () => {
    expect(toRemoveScheduleInput('p1', CareType.FERTILIZING)).toEqual({
      plantId: 'p1',
      careType: CareType.FERTILIZING,
    });
  });
});
