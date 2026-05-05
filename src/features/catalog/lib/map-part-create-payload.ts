import type { PartCreateFormValues } from "@/features/catalog/lib/part-create-schema";
import type { CreateCatalogPartPayload } from "@/features/catalog/lib/catalog-api-types";

interface MapPartCreatePayloadInput {
  values: PartCreateFormValues;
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

export function mapPartCreateFormToPayload({
  values,
  shopId,
  itemId,
}: MapPartCreatePayloadInput): CreateCatalogPartPayload {
  const code = optionalTrimmed(values.code);
  const qboItemRefId = optionalTrimmed(values.qboItemRefId);
  const price = roundMoney(values.price);
  const cost = roundMoney(values.cost);
  const coreCost = roundMoney(values.coreCost);

  return {
    ...(itemId ? { _id: itemId } : {}),
    title: values.title.trim(),
    titleFR: values.titleFR?.trim() ?? "",
    ...(code ? { code } : {}),
    type: "part",
    markUp: values.markUp,
    isTaxable: values.isTaxable,
    price,
    notes: values.notes?.trim() ?? "",
    description: values.description?.trim() ?? "",
    descriptionFR: values.descriptionFR?.trim() ?? "",
    internalNotes: values.internalNotes?.trim() ?? "",
    ...(qboItemRefId ? { qboItemRefId, qboId: qboItemRefId } : {}),
    ...(qboItemRefId ? { locationQboItemRefId: { [shopId]: qboItemRefId } } : {}),
    displayHoursOnOrder: values.displayHoursOnOrder,
    displayDescOnOrder: values.displayDescOnOrder,
    commissionable: values.commissionable,
    status: values.status,
    costType: "cost",
    ...(values.category ? { category: values.category } : {}),
    stocked: true,
    ...(values.supplier ? { supplier: values.supplier } : {}),
    ...(values.pricing ? { pricing: values.pricing } : {}),
    shopDetails: [
      {
        shopId,
        ...(values.pricing ? { pricing: values.pricing } : {}),
        price,
        maxQuantity: values.maxQuantity,
        restockLevel: values.restockLevel,
      },
    ],
    associatedItems: [],
    hasCore: values.hasCore,
    coreCost: values.hasCore ? coreCost : 0,
    hasMarkedInventory: false,
    isForceStockUpdate: false,
    isPriceManuallyAdded: false,
    isChangeInPriceMatrix: false,
    partsTechDetails: {
      partNumber: code ?? "",
      partId: "",
      storeId: "",
      lineCardId: "",
      orderItemId: "",
      brandId: values.partSpecification?.brand?.id ?? "",
    },
    isFluid: false,
    fluidDetails: {},
    tags: values.tags.length > 0 ? values.tags : [],
    cost,
    salesCode: values.salesCode ?? {},
    isAutoAssign: false,
    count: values.defaultQty,
    restockLevel: values.restockLevel,
    maxQuantity: values.maxQuantity,
    isWarrantyEligible: false,
    ...(values.partSpecification ? { partSpecification: values.partSpecification } : {}),
  };
}

