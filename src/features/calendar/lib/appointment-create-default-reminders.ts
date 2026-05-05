import type { AppointmentCreateReminderRule } from "../types";

/** Matches legacy inactive reminder slots when the API expects fixed keys. */
export const DEFAULT_APPOINTMENT_REMINDER_RULES: AppointmentCreateReminderRule[] = [
  { key: "h", frequency: 1, isActive: false },
  { key: "d", frequency: 1, isActive: false },
];
