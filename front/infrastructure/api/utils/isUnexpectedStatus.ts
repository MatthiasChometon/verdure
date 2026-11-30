// A failure nobody could have prevented: no answer at all, or a 5xx.
export const isUnexpectedStatus = (status: number | undefined): boolean =>
  status === undefined || status >= 500;
