import {
  eachMonthOfInterval,
  eachWeekOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  getISOWeek,
  getISOWeekYear,
  isAfter,
  isValid,
  max,
  min,
  parseISO,
  startOfMonth,
  startOfWeek,
} from "date-fns";

const ISO = "yyyy-MM-dd";

export type YoyGranularity = "month" | "week";

export interface YoyBucket {
  startDate: string;
  endDate: string;
  label: string;
}

export const MAX_BUCKETS: Record<YoyGranularity, number> = {
  month: 24,
  week: 52,
};

function formatMonthLabel(d: Date): string {
  return format(d, "MMM yy");
}

function formatWeekLabel(weekStart: Date): string {
  const w = getISOWeek(weekStart);
  const y = getISOWeekYear(weekStart);
  return `W${String(w).padStart(2, "0")} ${y}`;
}

/**
 * Produces the same label shape as {@link generateYoyBuckets} for a bucket
 * that starts at `startIso` (used for prior-year ranges).
 */
export function formatYoyPriorPeriodLabel(startIso: string, granularity: YoyGranularity): string {
  const start = parseISO(startIso);
  if (!isValid(start)) return "—";
  if (granularity === "month") {
    return formatMonthLabel(startOfMonth(start));
  }
  const weekStart = startOfWeek(start, { weekStartsOn: 1 });
  return formatWeekLabel(weekStart);
}

/**
 * Splits an inclusive date range into period buckets (month, ISO week Mon–Sun, or day).
 * When the number of buckets exceeds the cap for the granularity, keeps the most recent periods.
 */
export function generateYoyBuckets(
  fromIso: string,
  toIso: string,
  granularity: YoyGranularity
): YoyBucket[] {
  const start = parseISO(fromIso);
  const end = parseISO(toIso);
  if (!isValid(start) || !isValid(end) || isAfter(start, end)) {
    return [];
  }

  const buckets: YoyBucket[] = [];

  if (granularity === "month") {
    const months = eachMonthOfInterval({
      start: startOfMonth(start),
      end: startOfMonth(end),
    });
    for (const monthStart of months) {
      const monthEnd = endOfMonth(monthStart);
      const bucketStart = max([monthStart, start]);
      const bucketEnd = min([monthEnd, end]);
      if (isAfter(bucketStart, bucketEnd)) continue;
      buckets.push({
        startDate: format(bucketStart, ISO),
        endDate: format(bucketEnd, ISO),
        label: formatMonthLabel(bucketStart),
      });
    }
  } else if (granularity === "week") {
    const intervalStart = startOfWeek(start, { weekStartsOn: 1 });
    const intervalEnd = endOfWeek(end, { weekStartsOn: 1 });
    // weekStartsOn: 1 must be passed here — the default (0 = Sunday) would generate
    // Sunday starts, making endOfWeek(sunday, {weekStartsOn:1}) equal to that same
    // Sunday and collapsing every bucket to a single day.
    const weeks = eachWeekOfInterval(
      { start: intervalStart, end: intervalEnd },
      { weekStartsOn: 1 },
    );
    for (const weekStart of weeks) {
      const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
      const bucketStart = max([weekStart, start]);
      const bucketEnd = min([weekEnd, end]);
      if (isAfter(bucketStart, bucketEnd)) continue;
      buckets.push({
        startDate: format(bucketStart, ISO),
        endDate: format(bucketEnd, ISO),
        label: formatWeekLabel(weekStart),
      });
    }
  }

  const cap = MAX_BUCKETS[granularity];
  if (buckets.length > cap) {
    return buckets.slice(-cap);
  }
  return buckets;
}
