import {
  endOfISOWeek,
  format,
  getISOWeek,
  getISOWeekYear,
  parseISO,
  setISOWeek,
  setISOWeekYear,
  startOfISOWeek,
} from "date-fns";

const ISO = "yyyy-MM-dd";

/**
 * HTML `input[type="week"]` value (e.g. `2026-W03`) → Monday–Sunday inclusive ISO dates.
 */
export function weekInputToIsoRange(value: string): { from: string; to: string } | null {
  const m = /^(\d{4})-W(\d{2})$/.exec(value);
  if (!m) return null;
  const isoYear = Number(m[1]);
  const week = Number(m[2]);
  const jan4 = parseISO(`${isoYear}-01-04`);
  const withYear = setISOWeekYear(jan4, isoYear);
  const withWeek = setISOWeek(withYear, week);
  const start = startOfISOWeek(withWeek);
  const end = endOfISOWeek(withWeek);
  return { from: format(start, ISO), to: format(end, ISO) };
}

/** Any calendar day → `input[type="week"]` value for the ISO week containing that day. */
export function isoDateToWeekInputValue(isoDate: string): string {
  const d = parseISO(isoDate);
  const y = getISOWeekYear(d);
  const w = getISOWeek(d);
  return `${y}-W${String(w).padStart(2, "0")}`;
}
