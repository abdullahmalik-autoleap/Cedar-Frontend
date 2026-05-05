import type { Appointment } from "../types";

export const CALENDAR_DND_APPOINTMENT_TYPE = "calendar-appointment" as const;
export const CALENDAR_DND_DAY_COLUMN_TYPE = "calendar-day-column" as const;
export const CALENDAR_DND_WEEK_DAY_TYPE = "calendar-week-day" as const;

export interface CalendarAppointmentDragData {
  type: typeof CALENDAR_DND_APPOINTMENT_TYPE;
  appointment: Appointment;
}

export interface CalendarDayColumnDropData {
  type: typeof CALENDAR_DND_DAY_COLUMN_TYPE;
  techKey: string;
}

export interface CalendarWeekDayDropData {
  type: typeof CALENDAR_DND_WEEK_DAY_TYPE;
  dateMs: number;
}

export function isCalendarAppointmentDragData(
  value: unknown
): value is CalendarAppointmentDragData {
  return (
    typeof value === "object" &&
    value !== null &&
    (value as CalendarAppointmentDragData).type === CALENDAR_DND_APPOINTMENT_TYPE &&
    typeof (value as CalendarAppointmentDragData).appointment === "object" &&
    (value as CalendarAppointmentDragData).appointment !== null
  );
}

export function isCalendarDayColumnDropData(
  value: unknown
): value is CalendarDayColumnDropData {
  return (
    typeof value === "object" &&
    value !== null &&
    (value as CalendarDayColumnDropData).type === CALENDAR_DND_DAY_COLUMN_TYPE &&
    typeof (value as CalendarDayColumnDropData).techKey === "string"
  );
}

export function isCalendarWeekDayDropData(
  value: unknown
): value is CalendarWeekDayDropData {
  return (
    typeof value === "object" &&
    value !== null &&
    (value as CalendarWeekDayDropData).type === CALENDAR_DND_WEEK_DAY_TYPE &&
    typeof (value as CalendarWeekDayDropData).dateMs === "number"
  );
}
