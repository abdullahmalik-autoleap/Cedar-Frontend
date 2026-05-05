import {
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfDay,
  endOfDay,
  addDays,
  addWeeks,
  addMonths,
  subDays,
  subWeeks,
  subMonths,
  eachDayOfInterval,
  eachHourOfInterval,
  format,
  isSameDay,
  isToday,
  set,
} from "date-fns";
import type { CalendarView, CalendarSettings } from "../types";

export function getDateRange(date: Date, view: CalendarView): { start: Date; end: Date } {
  switch (view) {
    case "day":
      return { start: startOfDay(date), end: endOfDay(date) };
    case "week":
      return {
        start: startOfWeek(date, { weekStartsOn: 1 }),
        end: endOfWeek(date, { weekStartsOn: 1 }),
      };
    case "month":
      return { start: startOfMonth(date), end: endOfMonth(date) };
    default: {
      const _exhaustive: never = view;
      return _exhaustive;
    }
  }
}

export function navigateDate(date: Date, view: CalendarView, direction: "prev" | "next") {
  const forward: Record<CalendarView, (d: Date, n: number) => Date> = {
    day: addDays,
    week: addWeeks,
    month: addMonths,
  };
  const backward: Record<CalendarView, (d: Date, n: number) => Date> = {
    day: subDays,
    week: subWeeks,
    month: subMonths,
  };
  const fn = direction === "next" ? forward : backward;
  return fn[view](date, 1);
}

export function getWeekDays(date: Date) {
  const start = startOfWeek(date, { weekStartsOn: 1 });
  return eachDayOfInterval({ start, end: addDays(start, 6) });
}

export function getCenteredThreeWeekRange(date: Date): { start: Date; end: Date } {
  const currentWeekStart = startOfWeek(date, { weekStartsOn: 1 });
  const visibleStart = subDays(currentWeekStart, 7);
  return {
    start: visibleStart,
    end: addDays(visibleStart, 20),
  };
}

export function getCenteredThreeWeekDays(date: Date) {
  const { start, end } = getCenteredThreeWeekRange(date);
  return eachDayOfInterval({ start, end });
}

export function getHourSlots(startHour: number, endHour: number) {
  const base = new Date(2000, 0, 1);
  return eachHourOfInterval({
    start: set(base, { hours: startHour }),
    end: set(base, { hours: endHour }),
  });
}

export function getWorkingHoursForDay(
  dayOfWeek: number,
  settings: CalendarSettings[]
): { startHour: number; endHour: number; isOpen: boolean } {
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const dayName = dayNames[dayOfWeek] ?? "Sunday";
  const config = settings.find((s) => s.day === dayName);
  if (!config || !config.isOpened) {
    return { startHour: 8, endHour: 18, isOpen: false };
  }
  const startH = config.startHour.split(":")[0] ?? "0";
  const endH = config.endHour.split(":")[0] ?? "0";
  return {
    startHour: parseInt(startH, 10),
    endHour: parseInt(endH, 10),
    isOpen: true,
  };
}

export function formatDateRange(date: Date, view: CalendarView): string {
  const { start, end } = getDateRange(date, view);
  switch (view) {
    case "day":
      return format(date, "MMMM d, yyyy");
    case "week":
      return `${format(start, "MMM d")} – ${format(end, "d, yyyy")}`;
    case "month":
      return format(date, "MMMM yyyy");
  }
}

/** Delay before hover shows appointment detail popover (reduces jumpy previews). */
export const CALENDAR_APPOINTMENT_POPOVER_HOVER_DELAY_MS = 850;

/** Week view: per-lane pixel budget; day column width = max(day floor, peakLanes × this) so busy days aren’t squeezed into a fixed cap. */
export const WEEK_VIEW_OVERLAP_LANE_MIN_PX = 118;

/** Minimum width (px) for an open day column — used as a floor for sparse (single-lane) days. */
export const WEEK_VIEW_DAY_COLUMN_MIN_PX = 140;

export { format, isSameDay, isToday };
