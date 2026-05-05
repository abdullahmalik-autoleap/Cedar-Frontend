interface VehicleLike {
  year?: number | string;
  make?: string;
  model?: string;
  name?: string;
}

export function formatVehicleSummary(vehicle: VehicleLike | null | undefined): string {
  if (!vehicle) return "";
  const parts = [vehicle.year, vehicle.make, vehicle.model]
    .map((part) => (typeof part === "number" ? String(part) : part?.trim() ?? ""))
    .filter((part) => part.length > 0);
  if (parts.length > 0) return parts.join(" ");
  return vehicle.name?.trim() ?? "";
}
