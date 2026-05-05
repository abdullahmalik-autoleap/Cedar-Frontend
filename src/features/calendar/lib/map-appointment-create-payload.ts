import { format } from "date-fns";

import type {
  AppointmentCreateInitResponse,
  AppointmentCreatePayload,
  AppointmentCreateRecipient,
  Customer,
  CustomerContactRecord,
  CustomerVehicleDetail,
} from "../types";

import { DEFAULT_APPOINTMENT_REMINDER_RULES } from "./appointment-create-default-reminders";
import { buildAppointmentNotificationCopy } from "./appointment-create-message-templates";
import type { AppointmentCreateFormValues } from "./create-appointment-schema";

function splitFullName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 0) return { firstName: "", lastName: "" };
  if (parts.length === 1) return { firstName: parts[0] ?? "", lastName: "" };
  return { firstName: parts[0] ?? "", lastName: parts.slice(1).join(" ") };
}

function combineLocalDateTime(dateYmd: string, timeHm: string): Date {
  const [yRaw, mRaw, dRaw] = dateYmd.split("-").map(Number);
  const [hhRaw, mmRaw] = timeHm.split(":").map(Number);
  const y = yRaw ?? 0;
  const m = mRaw ?? 1;
  const d = dRaw ?? 1;
  const hh = hhRaw ?? 0;
  const mm = mmRaw ?? 0;
  return new Date(y, m - 1, d, hh, mm, 0, 0);
}

function companyDisplayName(init: AppointmentCreateInitResponse): string {
  const c = init.company;
  if (typeof c.name === "string" && c.name) return c.name;
  return "";
}

function getVehicleDisplayName(vehicle: CustomerVehicleDetail): string {
  const named = (vehicle.vehicleName ?? vehicle.name ?? "").trim();
  if (named.length > 0) return named;

  const ymm = [vehicle.year, vehicle.make, vehicle.model]
    .map((value) => (typeof value === "string" || typeof value === "number" ? String(value).trim() : ""))
    .filter((value) => value.length > 0)
    .join(" ")
    .trim();
  if (ymm.length > 0) return ymm;

  const plate = (vehicle.licensePlateNo ?? "").trim();
  if (plate.length > 0) return plate;

  const vin = (vehicle.VIN ?? "").trim();
  if (vin.length > 0) return vin;

  return vehicle._id;
}

function buildRecipients(
  contacts: CustomerContactRecord | null,
  customer: Customer
): AppointmentCreateRecipient[] {
  const fromContacts =
    contacts?.contactInfo?.filter(
      (entry) =>
        entry.isActive !== false &&
        entry.value &&
        entry._id &&
        (entry.contactType === "email" || entry.contactType === "phone")
    ) ?? [];

  const mapped: AppointmentCreateRecipient[] = fromContacts.map((entry) => ({
    type: entry.contactType === "phone" ? "sms" : "email",
    value: entry.value ?? "",
    recipientId: entry._id ?? "",
    isMarketingNotifEnabled: entry.isMarketingNotifEnabled ?? true,
    isOperationalNotifEnabled: entry.isOperationalNotifEnabled ?? true,
  }));

  if (mapped.length > 0) return mapped;

  if (customer.email) {
    return [
      {
        type: "email",
        value: customer.email,
        recipientId: customer.contactId ?? customer._id,
        isMarketingNotifEnabled: true,
        isOperationalNotifEnabled: true,
      },
    ];
  }

  if (customer.phone) {
    return [
      {
        type: "sms",
        value: customer.phone,
        recipientId: customer.contactId ?? customer._id,
        isMarketingNotifEnabled: true,
        isOperationalNotifEnabled: true,
      },
    ];
  }

  return [];
}

export function mapToAppointmentCreatePayload(
  values: AppointmentCreateFormValues,
  options: {
    customer: Customer;
    vehicle: CustomerVehicleDetail;
    init: AppointmentCreateInitResponse;
    techDisplayName: string;
    contacts: CustomerContactRecord | null;
    appointmentRequest?: {
      code: string;
      appointmentRequestId: string;
    };
  }
): AppointmentCreatePayload {
  const { customer, vehicle, init, techDisplayName, contacts, appointmentRequest } = options;
  const { firstName, lastName } = splitFullName(customer.fullName);

  const startLocal = combineLocalDateTime(values.date, values.startTime);
  const endLocal = combineLocalDateTime(values.date, values.endTime);
  const start = format(startLocal, "yyyy-MM-dd HH:mm");
  const end = format(endLocal, "yyyy-MM-dd HH:mm");

  const companyName = companyDisplayName(init);
  const appointmentDateTime = format(startLocal, "PPp");
  const msg = buildAppointmentNotificationCopy(init, {
    customerName: customer.fullName,
    companyName: companyName || "Shop",
    appointmentDateTime,
  });

  const recipients = buildRecipients(contacts, customer);

  return {
    isForcedTechSchedule: false,
    title: values.title,
    color: values.color,
    confirmationSubject: msg.confirmationSubject,
    confirmationText: msg.confirmationText,
    cancellationText: msg.cancellationText,
    manualConfirmationText: msg.manualConfirmationText,
    reminderSubject: msg.reminderSubject,
    reminderText: msg.reminderText,
    notes: values.notes,
    reminders: DEFAULT_APPOINTMENT_REMINDER_RULES,
    estimate: null,
    techs: [{ techId: values.techId, name: techDisplayName }],
    start,
    end,
    startDateTime: startLocal.toISOString(),
    endDateTime: endLocal.toISOString(),
    isSMS: values.isSMS,
    isEmail: values.isEmail,
    customer: {
      customerId: customer._id,
      fullName: customer.fullName,
      firstName,
      lastName,
      phone: customer.phone ?? "",
      phone2: "",
      notes: "",
      displayName: customer.fullName,
      companyName: customer.companyName ?? "",
      isFleetCustomer: Boolean(customer.isFleetCustomer),
      email: customer.email ?? "",
      preferredLanguage: customer.preferredLanguage ?? "en",
    },
    vehicle: {
      vehicleId: vehicle._id,
      make: typeof vehicle.make === "string" ? vehicle.make : undefined,
      model: typeof vehicle.model === "string" ? vehicle.model : undefined,
      year: vehicle.year,
      vehicle: typeof vehicle.engine === "string" ? vehicle.engine : undefined,
      name: getVehicleDisplayName(vehicle),
    },
    isConfirmationOn: values.isConfirmationOn,
    isReminderOn: values.isReminderOn,
    browserSessionId: Date.now(),
    status: "scheduled",
    manualConfirm: values.manualConfirm,
    confirmationRecipients: recipients,
    reminderRecipients: recipients,
    appointmentRequests: appointmentRequest,
    languageChangeLogs: [],
    debuggingLogs: [],
  };
}
