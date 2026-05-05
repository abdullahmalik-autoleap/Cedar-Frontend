import type { TechJobVehicle } from "../../types";

/** Resolves shop vehicle id from a tech job vehicle payload. */
export function shopVehicleIdFromJobVehicle(
  vehicle: TechJobVehicle | undefined
): string | undefined {
  if (!vehicle?.vehicleId) return undefined;
  const v = vehicle.vehicleId;
  if (typeof v === "string") return v;
  return v._id;
}
