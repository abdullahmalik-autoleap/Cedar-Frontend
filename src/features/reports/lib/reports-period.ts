import { addDays, differenceInCalendarDays, isValid, parseISO, subYears } from "date-fns";

import { formatDashboardDate } from "@/features/dashboard/lib/dashboard-period";

/**
 * Previous calendar window of equal inclusive length immediately before `startDate`.
 */
export function getPriorReportsRange(startDate: string, endDate: string): {
  startDate: string;
  endDate: string;
} | null {
  const start = parseISO(startDate);
  const end = parseISO(endDate);
  if (!isValid(start) || !isValid(end)) return null;
  const days = differenceInCalendarDays(end, start) + 1;
  if (days < 1) return null;
  const priorEnd = addDays(start, -1);
  const priorStart = addDays(priorEnd, -(days - 1));
  return {
    startDate: formatDashboardDate(priorStart),
    endDate: formatDashboardDate(priorEnd),
  };
}

/**
 * Same inclusive calendar window shifted back exactly one year (for YoY comparison).
 */
export function getSamePeriodPriorYear(startDate: string, endDate: string): {
  startDate: string;
  endDate: string;
} | null {
  const start = parseISO(startDate);
  const end = parseISO(endDate);
  if (!isValid(start) || !isValid(end)) return null;
  if (differenceInCalendarDays(end, start) < 0) return null;
  return {
    startDate: formatDashboardDate(subYears(start, 1)),
    endDate: formatDashboardDate(subYears(end, 1)),
  };
}
