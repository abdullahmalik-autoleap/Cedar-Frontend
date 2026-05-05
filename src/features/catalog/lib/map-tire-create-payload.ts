import type { TireCreateFormValues } from "@/features/catalog/lib/tire-create-schema";
import type { CreateCatalogTirePayload } from "@/features/catalog/lib/catalog-api-types";

interface MapTireCreatePayloadInput {
  values: TireCreateFormValues;
  shopId: string;
  itemId?: string;
}

function optionalTrimmed(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

function composeTireSize(values: TireCreateFormValues): string {
  if (values.sizeMode === "raw") {
    return values.rawSize?.trim() ?? "";
  }
  const width = values.tireWidth?.trim() ?? "";
  const profile = values.tireProfile?.trim() ?? "";
  const diameter = values.tireDiameter?.trim() ?? "";
  return `${width}/${profile}R${diameter}`;
}

function composeWhichPricingMatrixUsed(
  values: TireCreateFormValues,
  scope: "shop" | "item"
): string | undefined {
  const matrix = values.pricing;
  if (!matrix?.name) return undefined;
  // Format observed in `tire-1.har`:
  //   shopDetails:   "<matrixName>:undefined:<price>"
  //   item-level:    "<matrixName>:Tire matrix:0"
  // The middle/right tokens come from upstream's matrix metadata; we keep the
  // safe defaults until the matrix lookup endpoint surfaces real values.
  if (scope === "shop") {
    return `${matrix.name}:undefined:${roundMoney(values.price)}`;
  }
  return `${matrix.name}:Tire matrix:0`;
}

/**
 * Build the body for `POST /items/create/tire`.
 *
 * Field mapping is locked to the request observed in `tire-1.har` so the
 * upstream contract stays the source of truth. Anything not in that contract
 * (e.g. `feeValueType`, `tireSizeSearch`, `isPassThroughTax`) is intentionally
 * omitted from the create payload.
 */
export function mapTireCreateFormToPayload({
  values,
  shopId,
  itemId,
}: MapTireCreatePayloadInput): CreateCatalogTirePayload {
  const titleFR = optionalTrimmed(values.titleFR);
  const code = optionalTrimmed(values.code);
  const qboItemRefId = optionalTrimmed(values.qboItemRefId);
  const description = optionalTrimmed(values.description);
  const descriptionFR = optionalTrimmed(values.descriptionFR);
  const notes = optionalTrimmed(values.notes);
  const internalNotes = optionalTrimmed(values.internalNotes);
  const model = values.model.trim();
  const price = roundMoney(values.price);
  const cost = roundMoney(values.cost);
  const size = composeTireSize(values);
  const brandName = values.brand.name?.trim() ?? "";
  const brandId = optionalTrimmed(values.brand.id);
  const title = `${size} ${model}`.trim();
  const matrix = values.pricing && values.pricing.pricingId ? values.pricing : undefined;
  const whichPricingMatrixUsedShop = composeWhichPricingMatrixUsed(values, "shop");
  const whichPricingMatrixUsedItem = composeWhichPricingMatrixUsed(values, "item");

  // shopDetails fields are strings on the wire — preserve that to avoid
  // upstream double-conversion bugs (see HAR sample `"maxQuantity":"12"`).
  const maxQuantityStr = String(values.maxQuantity ?? 0);
  const restockLevelStr = String(values.restockLevel ?? 0);

  return {
    ...(itemId ? { _id: itemId } : {}),
    type: "tire",
    title,
    ...(titleFR ? { titleFR } : {}),
    ...(code ? { code } : {}),
    isTaxable: values.isTaxable,
    price,
    cost,
    costType: "cost",
    notes,
    description,
    ...(descriptionFR ? { descriptionFR } : {}),
    ...(internalNotes ? { internalNotes } : {}),
    ...(qboItemRefId ? { qboItemRefId, qboId: qboItemRefId } : {}),
    ...(qboItemRefId ? { locationQboItemRefId: { [shopId]: qboItemRefId } } : {}),
    displayHoursOnOrder: values.displayHoursOnOrder,
    displayDescOnOrder: values.displayDescOnOrder,
    commissionable: values.commissionable,
    status: values.status,
    category: values.category ?? { name: "" },
    ...(values.supplier ? { supplier: values.supplier } : {}),
    ...(matrix ? { pricing: matrix } : {}),
    shopDetails: [
      {
        shopId,
        ...(matrix ? { pricing: matrix } : {}),
        price,
        maxQuantity: maxQuantityStr,
        restockLevel: restockLevelStr,
        ...(whichPricingMatrixUsedShop
          ? { whichPricingMatrixUsed: whichPricingMatrixUsedShop }
          : {}),
      },
    ],
    ...(whichPricingMatrixUsedItem
      ? { whichPricingMatrixUsed: whichPricingMatrixUsedItem }
      : {}),
    maxQuantity: maxQuantityStr,
    restockLevel: restockLevelStr,
    count: values.defaultQuantity,
    hasMarkedInventory: values.hasMarkedInventory,
    isForceStockUpdate: false,
    isPriceManuallyAdded: true,
    isChangeInPriceMatrix: false,
    isAutoAssign: false,
    associatedItems: values.associatedFees.map((fee) => ({ itemId: fee.itemId })),
    locations: values.locations.map((loc) => ({
      locationId: loc.locationId,
      ...(loc.name ? { name: loc.name } : {}),
      ...(loc.warehouseId ? { warehouseId: loc.warehouseId } : {}),
    })),
    // Tire create payload tag shape (see `tire-1.har`):
    //   [{ categoryId: <tag _id>, name, tagType: "itemTag" }]
    ...(values.tags.length > 0
      ? {
          tags: values.tags
            .filter((tag) => tag._id && tag.name)
            .map((tag) => ({
              categoryId: tag._id,
              name: tag.name!,
              tagType: "itemTag" as const,
            })),
        }
      : {}),
    salesCode: values.salesCode ?? {},
    isWarrantyEligible: values.isWarrantyEligible,
    seasonality: values.seasonality,
    tireType: values.tireType,
    size,
    tireWidth: optionalTrimmed(values.tireWidth),
    tireProfile: optionalTrimmed(values.tireProfile),
    tireSize: optionalTrimmed(values.tireDiameter),
    ...(code ? { tireExternalId: code } : {}),
    model,
    ...(brandName ? { brand: brandName } : {}),
    ...(brandId ? { brandId } : {}),
    ...(brandName
      ? {
          partSpecification: {
            brand: {
              ...(brandId ? { id: brandId } : {}),
              name: brandName,
            },
          },
        }
      : {}),
    partsTechDetails: { partNumber: code ?? "" },
    loadIndex: optionalTrimmed(values.loadIndex),
    loadIndexDual: optionalTrimmed(values.loadIndexDual),
    speedRating: optionalTrimmed(values.speedRating),
    loadRange: optionalTrimmed(values.loadRange),
    sideWallStyle: optionalTrimmed(values.sideWallStyle),
    utqg: optionalTrimmed(values.utqg),
    wear: optionalTrimmed(values.wear),
    traction: optionalTrimmed(values.traction),
    temp: optionalTrimmed(values.temp),
    mileageRating: optionalTrimmed(values.mileageRating),
    mileageUnit: values.mileageUnit,
    fetValue: values.hasFet ? roundMoney(values.fetValue) : 0,
  };
}
