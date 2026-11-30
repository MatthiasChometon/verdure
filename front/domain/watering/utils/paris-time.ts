// Paris follows the European rule: UTC+1 in winter and UTC+2 from the last Sunday of March
// to the last Sunday of October, both changes at 01:00 UTC. Plain arithmetic gives it, with
// no Intl.DateTimeFormat: building one with a time zone loads the zone data and cost about
// 55 ms of one page's render (226 ms at the reference CPU slowdown).
const MARCH = 2;
const OCTOBER = 9;
const WINTER_OFFSET_HOURS = 1;
const SUMMER_OFFSET_HOURS = 2;

const lastSundayAtOneUtc = (year: number, month: number): number => {
  const lastDay = new Date(Date.UTC(year, month + 1, 0));
  return Date.UTC(year, month, lastDay.getUTCDate() - lastDay.getUTCDay(), 1);
};

export const parisOffsetHours = (instantMs: number): number => {
  const year = new Date(instantMs).getUTCFullYear();
  const summer =
    instantMs >= lastSundayAtOneUtc(year, MARCH) && instantMs < lastSundayAtOneUtc(year, OCTOBER);
  return summer ? SUMMER_OFFSET_HOURS : WINTER_OFFSET_HOURS;
};
