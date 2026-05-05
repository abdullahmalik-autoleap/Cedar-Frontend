import type { TireCreateFormValues } from "@/features/catalog/lib/tire-create-schema";
import type { TireConnectInventoryByPartNumberItem } from "@/features/catalog/lib/catalog-api-types";

const SEASONALITY_BY_SEASON: Record<string, TireCreateFormValues["seasonality"]> = {
  "all season": "allSeason",
  "all weather": "allWeather",
  "all terrain": "allTerrain",
  "highway terrain": "highwayTerrain",
  "mud terrain": "mudTerrain",
  performance: "performance",
  summer: "summer",
  touring: "touring",
  winter: "winter",
};

/**
 * HAR-confirmed tireType ids from `tire-1.har`:
 *   - 0: "Not Defined"
 *   - 1: "Passenger"
 *   - 2: "Light Truck/SUV"
 * Other legacy options exist in the UI but their ids are not yet observed
 * in the API — leaving them out until we can confirm.
 */
const TIRE_TYPE_BY_NAME: Record<string, NonNullable<TireCreateFormValues["tireType"]>> = {
  passenger: { name: "Passenger", tireTypeId: "1", isCommercial: false },
  "light truck": { name: "Light Truck/SUV", tireTypeId: "2", isCommercial: false },
  "light truck/suv": { name: "Light Truck/SUV", tireTypeId: "2", isCommercial: false },
  "medium truck": { name: "Medium/Heavy Trucks", tireTypeId: "3", isCommercial: true },
  "heavy truck": { name: "Medium/Heavy Trucks", tireTypeId: "3", isCommercial: true },
  "medium/heavy trucks": { name: "Medium/Heavy Trucks", tireTypeId: "3", isCommercial: true },
  trailer: { name: "Special Trailer", tireTypeId: "4", isCommercial: false },
  "special trailer": { name: "Special Trailer", tireTypeId: "4", isCommercial: false },
  agriculture: { name: "Agriculture", tireTypeId: "5", isCommercial: false },
  agricultural: { name: "Agriculture", tireTypeId: "5", isCommercial: false },
};

function coerceString(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return "";
}

function coerceNumber(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function coerceOptionalNumberString(value: unknown): string | undefined {
  const coerced = coerceString(value);
  return coerced.length > 0 ? coerced : undefined;
}

function normalizeKey(value: unknown): string {
  return coerceString(value).toLowerCase();
}

export function mapTireConnectToFormValues(
  item: TireConnectInventoryByPartNumberItem
): Partial<TireCreateFormValues> {
  const seasonality = SEASONALITY_BY_SEASON[normalizeKey(item.season)] ?? "";
  const tireType = TIRE_TYPE_BY_NAME[normalizeKey(item.tire_type)];
  const fetValue = coerceNumber(item.fet);
  const widthStr = coerceOptionalNumberString(item.size_w);
  const profileStr = coerceOptionalNumberString(item.size_h);
  const diameterStr = coerceOptionalNumberString(item.size_r);
  const hasStructuredSize = Boolean(widthStr && profileStr && diameterStr);

  return {
    brand: { name: coerceString(item.brand) },
    model: coerceString(item.model),
    code: coerceString(item.part_number) || coerceString(item.part_number_original),
    sizeMode: hasStructuredSize ? "structured" : "raw",
    tireWidth: widthStr,
    tireProfile: profileStr,
    tireDiameter: diameterStr,
    rawSize: hasStructuredSize ? undefined : coerceString(item.size),
    cost: coerceNumber(item.cost),
    price: coerceNumber(item.price),
    seasonality,
    tireType,
    speedRating: coerceString(item.speed_rating),
    loadIndex: coerceString(item.load_index),
    loadIndexDual: coerceString(item.load_index_dual),
    loadRange: coerceString(item.load_range),
    sideWallStyle: coerceString(item.side_wall_style),
    utqg: coerceString(item.utqg),
    wear: coerceString(item.wear),
    traction: coerceString(item.traction),
    temp: coerceString(item.temp),
    mileageRating: coerceString(item.mileage_rating),
    hasFet: fetValue > 0,
    fetValue,
  };
}
