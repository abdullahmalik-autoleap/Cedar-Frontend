import { format, parseISO } from "date-fns";

import type { CreateCustomerFormValues } from "@/features/customers";
import type { AppointmentCreateInitResponse, AppointmentRequest } from "../types";

import type { AppointmentCreateFormValues } from "./create-appointment-schema";

interface AppointmentCreateDefaultsOverrides {
  startTime?: string;
  endTime?: string;
  techId?: string;
}

function buildRequestServiceLines(request: AppointmentRequest): string[] {
  const lines: string[] = [];
  for (const category of request.serviceCategories ?? []) {
    for (const service of category.services ?? []) {
      const detail = service.details?.trim();
      const suffix = detail ? ` - ${detail}` : "";
      lines.push(`${service.name}${suffix}`);
    }
  }
  return lines;
}

function buildRequestNotes(request: AppointmentRequest): string {
  const sections: string[] = [];
  if (request.vehicle?.name) {
    sections.push(`Vehicle YMM: ${request.vehicle.name}`);
  }
  if (request.dropOffOption) {
    sections.push(`Vehicle drop off: ${request.dropOffOption === "dropOff" ? "Yes" : "No"}`);
  }

  const serviceLines = buildRequestServiceLines(request);
  if (serviceLines.length > 0) {
    sections.push(`Services:\n${serviceLines.map((line) => `* ${line}`).join("\n")}`);
  }
  if (request.description?.trim()) {
    sections.push(`Problem: ${request.description.trim()}`);
  }
  return sections.join("\n\n");
}

export function getAppointmentCreateDefaultValues(
  init: AppointmentCreateInitResponse | undefined,
  anchorDate: Date,
  overrides?: AppointmentCreateDefaultsOverrides
): AppointmentCreateFormValues {
  const color =
    init?.appointmentColorTags?.[0]?.value ??
    init?.company?.appsettings?.appointmentColors?.[0]?.value ??
    "#0E7169";
  const techs = (init?.technicians ?? []).filter((t) => t.isInActive !== true);
  const techId = overrides?.techId ?? techs[0]?._id ?? "";

  return {
    title: "",
    color,
    concerns: [{ notes: "" }],
    notes: "",
    customerId: "",
    vehicleId: "",
    techId,
    date: format(anchorDate, "yyyy-MM-dd"),
    startTime: overrides?.startTime ?? "09:00",
    endTime: overrides?.endTime ?? "10:00",
    isConfirmationOn: true,
    isReminderOn: true,
    isSMS: true,
    isEmail: true,
    manualConfirm: false,
  };
}

export function mapAppointmentRequestToFormDefaults(
  request: AppointmentRequest
): Partial<AppointmentCreateFormValues> {
  const start = parseISO(request.startDateTime);
  const end = parseISO(request.endDateTime);
  const serviceLines = buildRequestServiceLines(request);
  const concerns = [
    ...(request.description?.trim() ? [{ notes: request.description.trim() }] : []),
    ...serviceLines.map((line) => ({ notes: line })),
  ];

  return {
    title: `${request.customer.firstName} ${request.customer.lastName}`.trim(),
    date: format(start, "yyyy-MM-dd"),
    startTime: format(start, "HH:mm"),
    endTime: format(end, "HH:mm"),
    notes: buildRequestNotes(request),
    concerns: concerns.length > 0 ? concerns : [{ notes: "" }],
  };
}

function mapRequestLanguageToCustomerLanguage(
  language: string | undefined
): CreateCustomerFormValues["preferredLanguage"] {
  return language?.toUpperCase() === "FR" ? "FR" : "EN";
}

export function mapAppointmentRequestToCustomerPrefill(
  request: AppointmentRequest
): Partial<CreateCustomerFormValues> {
  return {
    firstName: request.customer.firstName ?? "",
    lastName: request.customer.lastName ?? "",
    phone: request.customer.phone ?? "",
    email: request.customer.email ?? "",
    preferredLanguage: mapRequestLanguageToCustomerLanguage(request.language),
    notes: request.description ?? "",
  };
}
