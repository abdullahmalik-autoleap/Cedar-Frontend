import { z } from "zod";

import type { VehicleLookupRecord } from "@/features/vehicles/lib/vehicle-lookup-types";

const optionalVinSchema = z
  .string()
  .trim()
  .regex(/^[A-HJ-NPR-Z0-9]{0,17}$/i, "vinInvalid");

const optionalMileageSchema = z.union([
  z.literal(""),
  z.string().regex(/^\d{1,7}$/, "mileageInvalid"),
]);

export const vehicleCreateTagSchema = z.object({
  _id: z.string().optional(),
  name: z.string().min(1),
  color: z.string().min(1),
  type: z.literal("vehicle"),
});

export const createVehicleFormSchema = z.object({
  searchLicensePlate: z.string().trim(),
  searchVin: optionalVinSchema,
  selectedState: z
    .object({
      _id: z.string().min(1),
      state: z.string().min(1),
      stateCode: z.string().min(1),
      country: z.string().min(1),
      isInActive: z.boolean(),
    })
    .nullable(),
  year: z.string().trim().min(1, "yearRequired"),
  make: z.string().trim().min(1, "makeRequired"),
  model: z.string().trim().min(1, "modelRequired"),
  trim: z.string().trim().optional(),
  engine: z.string().trim(),
  vin: optionalVinSchema,
  licensePlateNo: z.string().trim(),
  registrationState: z.string().trim(),
  registrationStateCode: z.string().trim(),
  mileage: optionalMileageSchema,
  mileageUnit: z.enum(["km", "mi"]),
  transmission: z.string().trim(),
  driveType: z.string().trim(),
  color: z.string().trim(),
  notes: z.string(),
  unitNumber: z.string().trim(),
  tags: z.array(vehicleCreateTagSchema),
  apiResponse: z.custom<VehicleLookupRecord | null>(),
  isMotorConnected: z.boolean(),
  isCarfaxConnected: z.boolean(),
  vehicleCheck: z.boolean(),
});

export type CreateVehicleFormValues = z.infer<typeof createVehicleFormSchema>;
