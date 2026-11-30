// Cap iterations so a zero/negative interval can never loop forever.
const MAX_OCCURRENCES = 400;

type DueDaysRules = {
  intervalOn: (
    day: string,
    summerDays: number | undefined,
    winterDays: number | undefined,
  ) => number | undefined;
  addDays: (isoDate: string, days: number) => string;
};

// Project each plant's recurring due dates across the visible range, not just
// the single next one: a plant watered every N days shows on every occurrence.
export const projectDueDays = (
  plants: Plant[],
  rangeFrom: string,
  rangeTo: string,
  { intervalOn, addDays }: DueDaysRules,
): Map<string, Plant[]> => {
  const map = new Map<string, Plant[]>();
  for (const plant of plants) {
    let due: string | undefined = plant.nextDueOn ?? undefined;
    for (
      let guard = 0;
      due !== undefined && due <= rangeTo && guard < MAX_OCCURRENCES;
      guard += 1
    ) {
      if (due >= rangeFrom) {
        const list = map.get(due) ?? [];
        list.push(plant);
        map.set(due, list);
      }
      const interval = intervalOn(
        due,
        plant.wateringIntervalSummerDays ?? undefined,
        plant.wateringIntervalWinterDays ?? undefined,
      );
      if (interval === undefined || interval <= 0) {
        break;
      }
      due = addDays(due, interval);
    }
  }
  return map;
};
