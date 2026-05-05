import type { Appointment } from "../types";

import {
  toAppointmentViewModel,
  type CalendarAppointmentViewModel,
} from "../lib/appointment-view-model";

export interface AppointmentLaneViewModel {
  laneId: string;
  technicianName: string;
  displayDate: string;
  appointments: CalendarAppointmentViewModel[];
  capacityMinutes: number;
}

export function toAppointmentLaneViewModel(input: {
  laneId: string;
  technicianName: string;
  dateIso: string;
  appointments: Appointment[];
  capacityMinutes?: number;
}): AppointmentLaneViewModel {
  return {
    laneId: input.laneId,
    technicianName: input.technicianName,
    displayDate: input.dateIso,
    appointments: input.appointments.map(toAppointmentViewModel),
    capacityMinutes: input.capacityMinutes ?? 8 * 60,
  };
}
