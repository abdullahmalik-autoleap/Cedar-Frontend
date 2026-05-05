import type { Appointment } from "../types";
import { formatCustomerName } from "@/shared/lib/format-name";
import { formatVehicleSummary } from "@/shared/lib/format-vehicle";

export interface CalendarAppointmentViewModel {
  id: string;
  title: string;
  color: string;
  startTime: Date;
  endTime: Date;
  customerName: string;
  vehicleName: string;
  techInitials: string[];
  durationMinutes: number;
}

export function toAppointmentViewModel(
  appointment: Appointment
): CalendarAppointmentViewModel {
  const startTime = new Date(appointment.startDateTime || appointment.start);
  const endTime = new Date(appointment.endDateTime || appointment.end);
  const durationMinutes = Math.max(
    0,
    Math.round((endTime.getTime() - startTime.getTime()) / 60000)
  );

  return {
    id: appointment._id,
    title: appointment.title,
    color: appointment.color,
    startTime,
    endTime,
    customerName: formatCustomerName(appointment.customer),
    vehicleName: formatVehicleSummary(appointment.vehicle),
    techInitials: (appointment.techs ?? []).map((tech) => tech.techName ?? "").filter(Boolean),
    durationMinutes,
  };
}
