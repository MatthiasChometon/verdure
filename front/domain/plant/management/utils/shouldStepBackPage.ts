// After a deletion the row is already gone: an emptied later page means stepping back.
export const shouldStepBackPage = (remainingPlants: number, page: number): boolean =>
  remainingPlants === 0 && page > 1;
