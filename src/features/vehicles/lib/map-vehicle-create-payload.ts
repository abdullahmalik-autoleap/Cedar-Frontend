import type { CreateVehiclePayload, VehicleLookupRecord } from "@/features/vehicles/lib/vehicle-lookup-types";

import type { CreateVehicleFormValues } from "./create-vehicle-schema";

function toVehicleName(values: CreateVehicleFormValues): string {
  return [values.year, values.make, values.model, values.trim ?? ""]
    .filter(Boolean)
    .join(" ")
    .trim();
}

function normalizeVin(value: string): string {
  return value.trim().toUpperCase();
}

function parseYear(value: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function toMileageReading(value: string): string {
  return value.trim().length > 0 ? value.trim() : "0";
}

function sanitizeLookupRecord(record: VehicleLookupRecord | null): VehicleLookupRecord | null {
  return record ?? null;
}

interface MapVehicleCreatePayloadArgs {
  values: CreateVehicleFormValues;
  customerId: string;
  customerName: string;
}

export function mapVehicleCreatePayload({
  values,
  customerId,
  customerName,
}: MapVehicleCreatePayloadArgs): CreateVehiclePayload {
  const vehicleName = toVehicleName(values);
  const vin = normalizeVin(values.vin);
  const licensePlateNo = values.licensePlateNo.trim();

  return {
    name: vehicleName,
    vehicleName,
    VIN: vin,
    ODM: [
      {
        reading: toMileageReading(values.mileage),
        readingDate: new Date().toISOString(),
        mileageMeasuringUnit: values.mileageUnit,
      },
    ],
    plate: licensePlateNo,
    year: parseYear(values.year),
    make: values.make.trim(),
    trim: (values.trim ?? "").trim(),
    model: values.model.trim(),
    notes: values.notes,
    licensePlateNo,
    engine: values.engine.trim(),
    isMotorConnected: values.isMotorConnected,
    isCarfaxConnected: values.isCarfaxConnected,
    apiResponse: sanitizeLookupRecord(values.apiResponse),
    customerId,
    customerName,
    registrationState: values.registrationState.trim(),
    registrationStateCode: values.registrationStateCode.trim(),
    vehicleCheck: values.vehicleCheck,
    transmission: values.transmission.trim(),
    driveType: values.driveType.trim(),
    color: values.color.trim(),
    tags: values.tags.map((tag) => ({
      _id: tag._id,
      name: tag.name,
      color: tag.color,
      type: "vehicle",
    })),
    unitNumber: values.unitNumber.trim(),
  };
}
