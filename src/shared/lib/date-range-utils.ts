/**
 * Date range presets, relative intervals, and label formatting.
 * Ported from Juniper2's lib/date-utils.ts.
 */
import {
  format,
  subDays,
  subWeeks,
  subMonths,
  subQuarters,
  subYears,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfQuarter,
  endOfQuarter,
  startOfYear,
  endOfYear,
  parse,
  isValid,
} from "date-fns";

export interface ResolvedDateRange {
  start: string;
  end: string;
}

const ISO = "yyyy-MM-dd";

function fmt(d: Date): string {
  return format(d, ISO);
}

export type PresetName =
  | "today"
  | "yesterday"
  | "last7"
  | "last14"
  | "last30"
  | "last90"
  | "thisWeek"
  | "lastWeek"
  | "thisMonth"
  | "lastMonth"
  | "thisQuarter"
  | "lastQuarter"
  | "thisYear"
  | "lastYear"
  /** Jan 1 – today of prior year (matches YoY “same period” baseline). */
  | "samePeriodPriorYear";

export const PRESET_NAMES: PresetName[] = [
  "today",
  "yesterday",
  "last7",
  "last14",
  "last30",
  "last90",
  "thisWeek",
  "lastWeek",
  "thisMonth",
  "lastMonth",
  "thisQuarter",
  "lastQuarter",
  "thisYear",
  "lastYear",
  "samePeriodPriorYear",
];

const WEEK_OPTS = { weekStartsOn: 1 as const };

export function resolvePreset(name: PresetName, anchor?: Date): ResolvedDateRange {
  const now = anchor ?? new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  switch (name) {
    case "today":
      return { start: fmt(today), end: fmt(today) };
    case "yesterday": {
      const d = subDays(today, 1);
      return { start: fmt(d), end: fmt(d) };
    }
    case "last7":
      return { start: fmt(subDays(today, 6)), end: fmt(today) };
    case "last14":
      return { start: fmt(subDays(today, 13)), end: fmt(today) };
    case "last30":
      return { start: fmt(subDays(today, 29)), end: fmt(today) };
    case "last90":
      return { start: fmt(subDays(today, 89)), end: fmt(today) };
    case "thisWeek":
      return { start: fmt(startOfWeek(today, WEEK_OPTS)), end: fmt(today) };
    case "lastWeek": {
      const prev = subWeeks(today, 1);
      return {
        start: fmt(startOfWeek(prev, WEEK_OPTS)),
        end: fmt(endOfWeek(prev, WEEK_OPTS)),
      };
    }
    case "thisMonth":
      return { start: fmt(startOfMonth(today)), end: fmt(today) };
    case "lastMonth": {
      const prev = subMonths(today, 1);
      return { start: fmt(startOfMonth(prev)), end: fmt(endOfMonth(prev)) };
    }
    case "thisQuarter":
      return { start: fmt(startOfQuarter(today)), end: fmt(today) };
    case "lastQuarter": {
      const prev = subQuarters(today, 1);
      return { start: fmt(startOfQuarter(prev)), end: fmt(endOfQuarter(prev)) };
    }
    case "thisYear":
      return { start: fmt(startOfYear(today)), end: fmt(today) };
    case "lastYear": {
      const prev = subYears(today, 1);
      return { start: fmt(startOfYear(prev)), end: fmt(endOfYear(prev)) };
    }
    case "samePeriodPriorYear": {
      const start = startOfYear(today);
      return {
        start: fmt(subYears(start, 1)),
        end: fmt(subYears(today, 1)),
      };
    }
  }
}

export type IntervalUnit = "days" | "weeks" | "months" | "quarters" | "years";

export const INTERVAL_UNITS: IntervalUnit[] = ["days", "weeks", "months", "quarters", "years"];

export function resolveRelativeInterval(
  count: number,
  unit: IntervalUnit,
  endDate?: Date
): ResolvedDateRange {
  const to = endDate ?? new Date();
  const toDay = new Date(to.getFullYear(), to.getMonth(), to.getDate());

  const subFn = { days: subDays, weeks: subWeeks, months: subMonths, quarters: subQuarters, years: subYears };
  const from = subFn[unit](toDay, count);

  return { start: fmt(from), end: fmt(toDay) };
}

/**
 * @returns the previous period of equal length ending the day before `start`.
 */
export function getPreviousPeriod(start: string, end: string): ResolvedDateRange {
  const from = parse(start, ISO, new Date());
  const to = parse(end, ISO, new Date());
  const spanMs = to.getTime() - from.getTime();
  const prevTo = subDays(from, 1);
  const prevFrom = new Date(prevTo.getTime() - spanMs);
  return { start: fmt(prevFrom), end: fmt(prevTo) };
}

export function detectActivePreset(start: string, end: string): PresetName | null {
  for (const name of PRESET_NAMES) {
    const range = resolvePreset(name);
    if (range.start === start && range.end === end) return name;
  }
  return null;
}

/**
 * Human-readable range label. Full calendar months collapse to "March 2026",
 * same-day to a single date, and cross-year ranges include both years.
 */
export function formatRangeLabel(start: string, end: string, locale: string): string {
  const from = parse(start, ISO, new Date());
  const to = parse(end, ISO, new Date());
  if (!isValid(from) || !isValid(to)) return `${start} \u2013 ${end}`;

  if (
    from.getDate() === 1 &&
    from.getMonth() === to.getMonth() &&
    from.getFullYear() === to.getFullYear()
  ) {
    const lastDay = new Date(from.getFullYear(), from.getMonth() + 1, 0).getDate();
    if (to.getDate() === lastDay) {
      return new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(from);
    }
  }

  if (start === end) {
    return new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric" }).format(from);
  }

  const fmtShort = (d: Date) =>
    new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" }).format(d);
  const yearStr = to.getFullYear().toString();

  if (from.getFullYear() === to.getFullYear()) {
    return `${fmtShort(from)} \u2013 ${fmtShort(to)}, ${yearStr}`;
  }

  const fmtFull = (d: Date) =>
    new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric" }).format(d);
  return `${fmtFull(from)} \u2013 ${fmtFull(to)}`;
}
