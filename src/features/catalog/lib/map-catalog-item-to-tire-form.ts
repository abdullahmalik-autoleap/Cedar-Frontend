import {
  getTireCreateDefaultValues,
  type TireCreateFormValues,
} from "@/features/catalog/lib/tire-create-schema";
import type { CatalogItem } from "@/features/catalog/lib/catalog-api-types";

const SEASONALITY_MAP: Record<string, TireCreateFormValues["seasonality"]> = {
  all: "allSeason",
  allseason: "allSeason",
  allweather: "allWeather",
  summer: "summer",
  winter: "winter",
  performance: "performance",
  touring: "touring",
  highwayterrain: "highwayTerrain",
  allterrain: "allTerrain",
  mudterrain: "mudTerrain",
};

/**
 * Mirrors `TIRE_TYPE_OPTIONS` in `tire-create-specs-section.tsx`. Keep in
 * sync if either list changes.
 */
const TIRE_TYPES_BY_ID: Record<string, NonNullable<TireCreateFormValues["tireType"]>> = {
  "0": { name: "Not Defined", tireTypeId: "0", isCommercial: false },
  "1": { name: "Passenger", tireTypeId: "1", isCommercial: false },
  "2": { name: "Light Truck/SUV", tireTypeId: "2", isCommercial: false },
  "3": { name: "Medium/Heavy Trucks", tireTypeId: "3", isCommercial: true },
  "4": { name: "Special Trailer", tireTypeId: "4", isCommercial: false },
  "5": { name: "Agriculture", tireTypeId: "5", isCommercial: false },
};

function normalizeSeasonality(value: string | undefined): TireCreateFormValues["seasonality"] {
  if (!value) return "";
  const key = value.replace(/[^a-z]/gi, "").toLowerCase();
  return SEASONALITY_MAP[key] ?? "";
}

function computeMarkup(cost: number, price: number): number {
  if (cost <= 0) return 0;
  const markup = ((price - cost) / cost) * 100;
  return Number.isFinite(markup) ? markup : 0;
}

function normalizeSalesCode(value: CatalogItem["salesCode"]): Record<string, unknown> {
  if (!value) return {};
  return {
    ...(value.salesCodeId ? { salesCodeId: value.salesCodeId } : {}),
    ...(value.salesCodePrimaryId ? { salesCodePrimaryId: value.salesCodePrimaryId } : {}),
    ...(value.title ? { title: value.title } : {}),
    ...(value.shortName ? { shortName: value.shortName } : {}),
    ...(value.salesGroup ? { salesGroup: value.salesGroup } : {}),
  };
}

function normalizePricing(value: CatalogItem["pricing"]): TireCreateFormValues["pricing"] {
  if (!value) return undefined;
  return {
    pricingId: value.pricingId ?? undefined,
    pricingRuleId: value.pricingRuleId ?? undefined,
    ...(value.name ? { name: value.name } : {}),
  };
}

function resolveTireType(item: CatalogItem): TireCreateFormValues["tireType"] {
  const resolvedById = item.tireType?.tireTypeId ? TIRE_TYPES_BY_ID[item.tireType.tireTypeId] : undefined;
  if (resolvedById) return resolvedById;
  if (item.tireType?.name?.trim()) {
    return {
      name: item.tireType.name.trim(),
      tireTypeId: item.tireType.tireTypeId ?? undefined,
      isCommercial: item.tireType.isCommercial ?? false,
    };
  }
  if (item.tireType?.isCommercial === true) {
    return TIRE_TYPES_BY_ID["3"];
  }
  return undefined;
}

export function mapCatalogItemToTireFormValues(
  item: CatalogItem,
  shopId: string | null
): TireCreateFormValues {
  const defaults = getTireCreateDefaultValues();
  const shopDetail = item.shopDetails?.find((entry) => entry.shopId === shopId);

  const cost = item.cost ?? defaults.cost;
  const price = item.price ?? defaults.price;
  const structuredSizeAvailable =
    Boolean(item.tireWidth?.trim()) && Boolean(item.tireProfile?.trim()) && Boolean(item.tireSize?.trim());
  const seasonalValue = normalizeSeasonality(item.seasonality);
  const resolvedTireType = resolveTireType(item);
  const tags = (item.tags ?? []).filter((tag): tag is { _id: string; categoryId?: string; name?: string } =>
    Boolean(tag._id)
  );
  const code = item.code?.trim() || item.partsTechDetails?.partNumber?.trim() || "";
  const brandName = item.partSpecification?.brand?.name?.trim() || item.brand?.trim() || "";
  const brandId = item.partSpecification?.brand?.id ?? item.brandId ?? "";
  const fetValue = item.fetValue ?? 0;

  return {
    ...defaults,
    brand: { id: brandId, name: brandName },
    model: item.model?.trim() ?? "",
    titleFR: item.titleFR ?? "",
    code,
    cost,
    price,
    markUp: computeMarkup(cost, price),
    status: item.status ?? defaults.status,
    isTaxable: item.isTaxable ?? defaults.isTaxable,
    displayHoursOnOrder: item.displayHoursOnOrder ?? defaults.displayHoursOnOrder,
    displayDescOnOrder: item.displayDescOnOrder ?? defaults.displayDescOnOrder,
    commissionable: item.commissionable ?? defaults.commissionable,
    isWarrantyEligible: item.isWarrantyEligible ?? item.warrantyEligible ?? defaults.isWarrantyEligible,
    seasonality: seasonalValue,
    tireType: resolvedTireType ?? defaults.tireType,
    sizeMode: structuredSizeAvailable ? "structured" : "raw",
    tireWidth: item.tireWidth ?? "",
    tireProfile: item.tireProfile ?? "",
    tireDiameter: item.tireSize ?? "",
    rawSize: structuredSizeAvailable ? "" : (item.size ?? ""),
    description: item.description ?? "",
    descriptionFR: item.descriptionFR ?? "",
    notes: item.notes ?? "",
    internalNotes: item.internalNotes ?? "",
    qboItemRefId: item.externalId ?? "",
    category: item.category,
    salesCode: normalizeSalesCode(item.salesCode),
    supplier: item.supplier ? { supplierId: item.supplier.supplierId, name: item.supplier.name } : undefined,
    pricing: normalizePricing(shopDetail?.pricing ?? item.pricing),
    hasFet: fetValue > 0,
    fetValue,
    defaultQuantity: item.count ?? defaults.defaultQuantity,
    hasMarkedInventory: item.hasMarkedInventory ?? defaults.hasMarkedInventory,
    associatedFees: (item.associatedItems ?? [])
      .filter((entry): entry is { itemId: string } => typeof entry?.itemId === "string")
      .map((entry) => ({ itemId: entry.itemId })),
    loadIndex: item.loadIndex ?? "",
    loadIndexDual: item.loadIndexDual ?? "",
    speedRating: item.speedRating ?? "",
    loadRange: item.loadRange ?? "",
    sideWallStyle: item.sideWallStyle ?? "",
    utqg: item.utqg ?? "",
    wear: item.wear ?? "",
    traction: item.traction ?? "",
    temp: item.temp ?? "",
    mileageRating: item.mileageRating ?? "",
    mileageUnit: item.mileageUnit ?? defaults.mileageUnit,
    maxQuantity: shopDetail?.maxQuantity ?? item.maxQuantity ?? defaults.maxQuantity,
    restockLevel: shopDetail?.restockLevel ?? item.restockLevel ?? defaults.restockLevel,
    locations: (item.locations ?? [])
      .filter((loc): loc is { locationId: string; name?: string; warehouseId?: string } =>
        typeof loc?.locationId === "string"
      )
      .map((loc) => ({
        locationId: loc.locationId,
        ...(loc.name ? { name: loc.name } : {}),
        ...(loc.warehouseId ? { warehouseId: loc.warehouseId } : {}),
      })),
    tags,
  };
}
