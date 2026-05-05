import {
  addDays,
  addMonths,
  endOfMonth,
  endOfWeek,
  format,
  isAfter,
  isValid,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";

import type { DashboardPeriodView } from "@/features/dashboard/types";

const WEEK_OPTIONS = { weekStartsOn: 1 as const };

export function formatDashboardDate(d: Date): string {
  return format(d, "yyyy-MM-dd");
}

export function parseDashboardDate(iso: string): Date | null {
  const d = parseISO(iso);
  return isValid(d) ? d : null;
}

/** Monday-based week containing `anchor`. */
export function getPeriodBounds(anchor: Date, view: DashboardPeriodView): { start: Date; end: Date } {
  if (view === "month") {
    return { start: startOfMonth(anchor), end: endOfMonth(anchor) };
  }
  return {
    start: startOfWeek(anchor, WEEK_OPTIONS),
    end: endOfWeek(anchor, WEEK_OPTIONS),
  };
}

export function getDefaultAnchor(view: DashboardPeriodView): Date {
  const now = new Date();
  return view === "month" ? startOfMonth(now) : startOfWeek(now, WEEK_OPTIONS);
}

export function shiftPeriodAnchor(anchor: Date, view: DashboardPeriodView, direction: -1 | 1): Date {
  if (view === "month") {
    return addMonths(anchor, direction);
  }
  return addDays(anchor, direction * 7);
}

/** True if moving one step forward would land on a period whose start is after today (local). */
export function isNextPeriodAnchorInFuture(anchor: Date, view: DashboardPeriodView): boolean {
  const nextAnchor = shiftPeriodAnchor(anchor, view, 1);
  const { start } = getPeriodBounds(nextAnchor, view);
  const today = startOfDay(new Date());
  return isAfter(startOfDay(start), today);
}

/** Far-past start for invoice aging (all open invoices), aligned with legacy SPA. */
export function invoiceAgingStartDate(periodEnd: Date): Date {
  return subMonths(periodEnd, 36);
}

/** Human-readable range label e.g. "Mar 30 – Apr 5, 2026". */
export function formatPeriodLabel(start: Date, end: Date, locale: string): string {
  const sameYear = start.getFullYear() === end.getFullYear();
  const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
  const startStr = start.toLocaleDateString(locale, {
    ...opts,
    year: sameYear ? undefined : "numeric",
  });
  const endStr = end.toLocaleDateString(locale, { ...opts, year: "numeric" });
  return `${startStr} – ${endStr}`;
}
