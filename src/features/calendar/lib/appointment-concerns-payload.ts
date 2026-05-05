import { format } from "date-fns";

import type { AppointmentConcernCreateBody } from "../types";

import type { AppointmentCreateFormValues } from "./create-appointment-schema";

export function buildAppointmentConcernsPayload(
  concerns: AppointmentCreateFormValues["concerns"],
  appointmentId: string,
  now: Date = new Date()
): AppointmentConcernCreateBody {
  const lastUpdatedAt = format(now, "yyyy-MM-dd HH:mm");

  return concerns
    .map((row) => row.notes.trim())
    .filter((notes) => notes.length > 0)
    .map((notes, index) => ({
      notes,
      index: index + 1,
      concernType: "customerConcern",
      expanded: false,
      lastUpdatedAt,
      concernCreatedFrom: "appointment",
      apptId: appointmentId,
    }));
}
