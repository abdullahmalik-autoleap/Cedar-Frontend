import type { CreateCatalogHazmatFeePayload } from "@/features/catalog/lib/catalog-api-types";

import type { FeeCreateFormValues } from "./fee-create-schema";

/**
 * Maps the fee creation form values to the API POST /items payload.
 * Mirrors the shape from /items/init/data?type=hazmatFee.
 */
export function mapFeeCreateFormToPayload(
  values: FeeCreateFormValues
): CreateCatalogHazmatFeePayload {
  return {
    type: "hazmatFee",
    title: values.title.trim(),
    titleFR: values.titleFR?.trim() ?? "",
    feeValueType: values.feeValueType,
    cost: values.cost,
    price: values.price,
    count: values.feeValueType === "fixed" ? values.defaultQty : 0,
    salesCode: values.salesCode ? { code: values.salesCode } : undefined,
    isPassThroughTax: values.isPassThroughTax,
    associatedItems: values.associatedItemId
      ? [{ itemId: values.associatedItemId }]
      : [],
    isTaxable: values.isTaxable,
    commissionable: values.commissionable,
    status: values.active,
    displayDescOnOrder: values.displayDescOnOrder,
    displayHoursOnOrder: values.displayQtyPriceOnOrder,
    description: values.description ?? "",
    descriptionFR: values.descriptionFR ?? "",
    internalNotes: values.internalNotes ?? "",
    qboItemRefId: values.qboItemRefId ?? "",
    locationQboItemRefId: {},
    qboId: "",
    tags: values.tags.map((t) => ({
      categoryId: t.id,
      name: t.name,
      tagType: "itemTag" as const,
    })),
  };
}
