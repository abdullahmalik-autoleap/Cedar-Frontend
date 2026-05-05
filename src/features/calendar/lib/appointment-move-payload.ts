import { format, parseISO } from "date-fns";

import type {
  Appointment,
  AppointmentCreateInitResponse,
  AppointmentCreatePayload,
  Customer,
  CustomerContactRecord,
  CustomerVehicleDetail,
} from "../types";

import type { AppointmentCreateFormValues } from "./create-appointment-schema";
import { mapToAppointmentCreatePayload } from "./map-appointment-create-payload";

function appointmentCustomerToCustomer(appointment: Appointment): Customer {
  return {
    _id: appointment.customer.customerId,
    fullName: appointment.customer.fullName,
    isActive: true,
    email: appointment.customer.email,
    phone: appointment.customer.phone,
    companyName: appointment.customer.companyName,
    isFleetCustomer: appointment.customer.isFleetCustomer,
    preferredLanguage: "en",
    contactId: appointment.customer.customerId,
  };
}

function appointmentVehicleToCustomerVehicleDetail(
  appointment: Appointment
): CustomerVehicleDetail | null {
  const v = appointment.vehicle;
  const id = v?.vehicleId;
  if (!v || !id) return null;

  return {
    _id: id,
    vehicleName: v.name,
    name: v.name,
    year: v.year,
    make: v.make,
    model: v.model,
    VIN: v.VIN,
    engine: v.engine,
    licensePlateNo: v.licensePlateNo,
    createdAt: v.createdAt,
    updatedAt: v.updatedAt,
  };
}

export function appointmentPrimaryTechKey(appointment: Appointment): string {
  const id = appointment.techs?.[0]?.techId;
  return id && id.length > 0 ? id : "unassigned";
}

/**
 * Builds a full PUT /appointments body to move an appointment to another day and/or technician
 * while preserving local start/end clock times.
 */
export function buildAppointmentMovePayload(
  appointment: Appointment,
  init: AppointmentCreateInitResponse,
  options: {
    targetDate: Date;
    /** Assigned technician id, or null for unassigned. */
    techId: string | null;
    techDisplayName: string;
    contacts: CustomerContactRecord | null;
  }
): AppointmentCreatePayload | null {
  const vehicle = appointmentVehicleToCustomerVehicleDetail(appointment);
  if (!vehicle) return null;

  const customer = appointmentCustomerToCustomer(appointment);
  const start = parseISO(appointment.startDateTime);
  const end = parseISO(appointment.endDateTime);

  const firstInitTech = init.technicians?.[0];
  const formTechId = options.techId ?? firstInitTech?._id ?? "";
  const mapTechDisplayName = options.techId
    ? options.techDisplayName
    : [firstInitTech?.firstName, firstInitTech?.lastName].filter(Boolean).join(" ").trim() || "Technician";

  const values: AppointmentCreateFormValues = {
    title: appointment.title,
    color: appointment.color,
    concerns: [{ notes: "" }],
    notes: appointment.notes ?? appointment.description ?? "",
    customerId: appointment.customer.customerId,
    vehicleId: vehicle._id,
    techId: formTechId,
    date: format(options.targetDate, "yyyy-MM-dd"),
    startTime: format(start, "HH:mm"),
    endTime: format(end, "HH:mm"),
    isConfirmationOn: appointment.isConfirmationOn ?? true,
    isReminderOn: appointment.isReminderOn ?? true,
    isSMS: appointment.isSMS ?? false,
    isEmail: appointment.isEmail ?? false,
    manualConfirm: appointment.manualConfirm ?? false,
  };

  const payload = mapToAppointmentCreatePayload(values, {
    customer,
    vehicle,
    init,
    techDisplayName: mapTechDisplayName,
    contacts: options.contacts,
  });

  return {
    ...payload,
    status: appointment.status,
    techs: options.techId
      ? [{ techId: options.techId, name: options.techDisplayName }]
      : [],
  };
}

export function isAppointmentMovePayloadComplete(
  payload: AppointmentCreatePayload,
  hadVehicle: boolean
): boolean {
  return (
    payload.title.trim().length > 0 &&
    payload.customer.customerId.trim().length > 0 &&
    hadVehicle &&
    payload.vehicle.vehicleId.trim().length > 0 &&
    payload.vehicle.name.trim().length > 0
  );
}
