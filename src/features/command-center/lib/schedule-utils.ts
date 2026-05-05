import type { Appointment } from "../types";

import type { TodayScheduleViewModel } from "../types";

const appointmentStartMs = (appointment: Appointment): number => {
  const stamp = appointment.startDateTime || appointment.start;
  const ms = Date.parse(stamp);
  return Number.isNaN(ms) ? 0 : ms;
};

export const toTodayScheduleViewModel = (appointments: Appointment[], now: Date): TodayScheduleViewModel => {
  const nowMs = now.getTime();
  const sorted = [...appointments].sort((a, b) => appointmentStartMs(a) - appointmentStartMs(b));

  const upcoming: Appointment[] = [];
  const completed: Appointment[] = [];

  sorted.forEach((appointment) => {
    if (appointmentStartMs(appointment) >= nowMs) {
      upcoming.push(appointment);
      return;
    }
    completed.push(appointment);
  });

  return { upcoming, completed };
};
