/** Date helpers that work on local calendar days as yyyy-MM-dd strings (no timezone drift). */
const pad = (n: number) => String(n).padStart(2, '0');

export const toIso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const fromIso = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const todayIso = () => toIso(new Date());

export const addDays = (iso: string, days: number) => {
  const d = fromIso(iso);
  d.setDate(d.getDate() + days);
  return toIso(d);
};

export const diffDays = (fromIsoDate: string, toIsoDate: string) =>
  Math.round((fromIso(toIsoDate).getTime() - fromIso(fromIsoDate).getTime()) / 86_400_000);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const formatDay = (iso: string) => {
  const d = fromIso(iso);
  return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
};

export const formatRange = (start: string, end: string) =>
  start === end ? formatDay(start) : `${formatDay(start)} → ${formatDay(end)}`;

export const dayParts = (iso: string) => {
  const d = fromIso(iso);
  return {weekday: DAYS[d.getDay()], day: d.getDate(), month: MONTHS[d.getMonth()]};
};

/** Campaign windows are picked as local days and stored as instants at 00:00 IST. */
export const istStart = (isoDay: string) => `${isoDay}T00:00:00+05:30`;
export const dayOf = (instant?: string | null) => (instant ? toIso(new Date(instant)) : undefined);
