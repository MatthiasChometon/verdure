import { describe, expect, it } from 'vitest';
import { projectDueDays } from './projectDueDays';

type PlantStub = Parameters<typeof projectDueDays>[0][number];

const plant = (id: string, nextDueOn: string | null, summer: number, winter: number): PlantStub =>
  ({
    id,
    nextDueOn,
    wateringIntervalSummerDays: summer,
    wateringIntervalWinterDays: winter,
  }) as unknown as PlantStub;

const addDays = (isoDate: string, days: number): string =>
  new Date(Date.parse(`${isoDate}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

const intervalOn = (
  day: string,
  summer: number | undefined,
  winter: number | undefined,
): number | undefined => {
  const month = Number(day.slice(5, 7));
  return month >= 4 && month <= 9 ? summer : winter;
};

const rules = { intervalOn, addDays };

describe('projectDueDays', () => {
  it('shows a plant on every occurrence inside the range', () => {
    const map = projectDueDays(
      [plant('a', '2026-07-01', 3, 10)],
      '2026-07-01',
      '2026-07-10',
      rules,
    );

    expect([...map.keys()]).toEqual(['2026-07-01', '2026-07-04', '2026-07-07', '2026-07-10']);
  });

  it('skips the occurrences before the range and stops after it', () => {
    const map = projectDueDays(
      [plant('a', '2026-06-28', 4, 10)],
      '2026-07-01',
      '2026-07-09',
      rules,
    );

    expect([...map.keys()]).toEqual(['2026-07-02', '2026-07-06']);
  });

  it('gathers the plants due on the same day, in plant order', () => {
    const map = projectDueDays(
      [plant('a', '2026-07-02', 30, 30), plant('b', '2026-07-02', 30, 30)],
      '2026-07-01',
      '2026-07-05',
      rules,
    );

    expect(map.get('2026-07-02')?.map((entry) => entry.id)).toEqual(['a', 'b']);
  });

  it('ignores a plant with no next due date', () => {
    const map = projectDueDays([plant('a', null, 3, 3)], '2026-07-01', '2026-07-31', rules);

    expect(map.size).toBe(0);
  });

  it('never loops on a zero or negative interval', () => {
    const zero = projectDueDays(
      [plant('a', '2026-07-01', 0, 0)],
      '2026-07-01',
      '2030-01-01',
      rules,
    );
    const negative = projectDueDays(
      [plant('a', '2026-07-01', -2, -2)],
      '2026-07-01',
      '2030-01-01',
      rules,
    );

    expect([...zero.keys()]).toEqual(['2026-07-01']);
    expect([...negative.keys()]).toEqual(['2026-07-01']);
  });

  it('caps the projection at 400 occurrences', () => {
    const map = projectDueDays([plant('a', '2026-07-01', 1, 1)], '2026-07-01', '2099-01-01', rules);

    expect(map.size).toBe(400);
  });
});
