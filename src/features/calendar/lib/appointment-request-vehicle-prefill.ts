import type { VehicleCreatePrefill } from "@/features/vehicles";
import type { AppointmentRequest } from "../types";

const YEAR_PATTERN = /^(19|20)\d{2}$/;

function normalizeToken(value: string | undefined): string {
  return value?.trim() ?? "";
}

function normalizeVin(value: string | undefined): string {
  const trimmed = value?.trim().toUpperCase() ?? "";
  return trimmed.replace(/[^A-HJ-NPR-Z0-9]/g, "").slice(0, 17);
}

function parseVehicleName(name: string): Pick<VehicleCreatePrefill, "year" | "make" | "model"> {
  const tokens = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (tokens.length === 0) return {};

  const [firstToken, ...restTokens] = tokens;
  if (!firstToken) return {};

  if (YEAR_PATTERN.test(firstToken)) {
    const [makeToken, ...modelTokens] = restTokens;
    return {
      year: firstToken,
      make: makeToken ?? "",
      model: modelTokens.join(" "),
    };
  }

  const [modelToken, ...modelRest] = restTokens;
  return {
    make: firstToken,
    model: [modelToken, ...modelRest].filter(Boolean).join(" "),
  };
}

export function mapAppointmentRequestToVehiclePrefill(
  request: AppointmentRequest
): VehicleCreatePrefill {
  const vehicle = request.vehicle;
  if (!vehicle) return {};

  const vehicleName = normalizeToken(vehicle.name);
  const parsedFromName = vehicleName ? parseVehicleName(vehicleName) : {};

  const year = normalizeToken(vehicle.year) || normalizeToken(parsedFromName.year);
  const make = normalizeToken(vehicle.make) || normalizeToken(parsedFromName.make);
  const model = normalizeToken(vehicle.model) || normalizeToken(parsedFromName.model);
  const engine = normalizeToken(vehicle.engine);
  const vin = normalizeVin(vehicle.VIN);
  const licensePlateNo = normalizeToken(vehicle.licensePlateNo);

  return {
    year: year || undefined,
    make: make || undefined,
    model: model || undefined,
    engine: engine || undefined,
    vin: vin || undefined,
    licensePlateNo: licensePlateNo || undefined,
    requestVehicleName: vehicleName || undefined,
  };
}
