import type {
  AppointmentCreateInitResponse,
  AppointmentTemplateEntry,
} from "../types";

export interface AppointmentMessagePlaceholders {
  customerName: string;
  companyName: string;
  appointmentDateTime: string;
}

function findTemplate(
  templates: AppointmentTemplateEntry[],
  type: string
): AppointmentTemplateEntry | undefined {
  return templates.find(
    (t) => (t.type ?? "").toLowerCase() === type.toLowerCase() && t.isInActive !== true
  );
}

function interpolate(raw: string, ph: AppointmentMessagePlaceholders): string {
  return raw
    .replaceAll("{company_name}", ph.companyName)
    .replaceAll("[company_name]", ph.companyName)
    .replaceAll("{customer_name}", ph.customerName)
    .replaceAll("[[customer_name]]", ph.customerName)
    .replaceAll("{appointment_datetime}", ph.appointmentDateTime)
    .replaceAll("{appointmentDateTime}", ph.appointmentDateTime);
}

export function buildAppointmentNotificationCopy(
  init: AppointmentCreateInitResponse,
  ph: AppointmentMessagePlaceholders
): {
  confirmationSubject: string;
  confirmationText: string;
  cancellationText: string;
  manualConfirmationText: string;
  reminderSubject: string;
  reminderText: string;
} {
  const conf = findTemplate(init.templates, "confirmation");
  const remind = findTemplate(init.templates, "reminder");
  const cancel = findTemplate(init.templates, "cancelReply");
  const manual = findTemplate(init.templates, "confirmReply");

  const confirmationSubject = interpolate(
    typeof conf?.subject === "string" && conf.subject
      ? conf.subject
      : "Appointment Confirmation: {company_name}",
    ph
  );
  const confirmationText = interpolate(
    typeof conf?.contents === "string" && conf.contents
      ? conf.contents
      : "<p>Hi {customer_name},</p><p>Your appointment is scheduled for {appointment_datetime}.</p>",
    ph
  );
  const reminderSubject = interpolate(
    typeof remind?.subject === "string" && remind.subject
      ? remind.subject
      : "Appointment Reminder: {company_name}",
    ph
  );
  const reminderText = interpolate(
    typeof remind?.contents === "string" && remind.contents
      ? remind.contents
      : "<p>Hi {customer_name},</p><p>This is a reminder for {appointment_datetime}.</p>",
    ph
  );
  const cancellationText = interpolate(
    typeof cancel?.contents === "string" && cancel.contents
      ? cancel.contents
      : "<p>Hi {customer_name},</p><p>Your appointment has been canceled.</p>",
    ph
  );
  const manualConfirmationText = interpolate(
    typeof manual?.contents === "string" && manual.contents
      ? manual.contents
      : "<p>Hi {customer_name},</p><p>Thank you for confirming your appointment on {appointment_datetime}.</p>",
    ph
  );

  return {
    confirmationSubject,
    confirmationText,
    cancellationText,
    manualConfirmationText,
    reminderSubject,
    reminderText,
  };
}
