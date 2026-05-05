/**
 * Shared Tailwind classes for appointment “chips” / timeline cards across
 * day, week, and month views so customer lines and overflow pills stay consistent.
 */

/** Customer / owner name (12px — text-xs). `min-w-0` so truncate works inside flex rows (e.g. week columns). */
export const calendarAppointmentCustomerNameClass =
  "min-w-0 text-xs font-semibold text-gray-900 dark:text-gray-100 truncate";

/** Secondary vehicle line under the name */
export const calendarAppointmentVehicleLineClass =
  "min-w-0 text-[10px] text-gray-600 dark:text-gray-400 truncate";

/** Mono license plate chip beside truncated vehicle (same as TimelineBlock) */
export const calendarLicensePlatePillClass =
  "text-[9px] font-mono text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-800 px-1 py-px rounded shrink-0";
