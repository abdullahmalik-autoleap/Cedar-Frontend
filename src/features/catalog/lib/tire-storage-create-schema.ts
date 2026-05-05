import { z } from "zod";

import type { CatalogItem } from "@/features/catalog/lib/catalog-api-types";

// ── Schema ────────────────────────────────────────────

export const tireStorageCreateFormSchema = z.object({
  title: z.string().min(1, "Required"),
  titleFR: z.string(),
  count: z.number().nullable(),
  pricingType: z.enum(["perTire", "flatFee"]),
  cost: z.number().min(0),
  price: z.number().min(0),
  inspectionId: z.string().min(1, "Required"),
  inspectionName: z.string(),
  isTaxable: z.boolean(),
  status: z.boolean(),
  commissionable: z.boolean(),
  displayDescOnOrder: z.boolean(),
  displayHoursOnOrder: z.boolean(),
  internalNotes: z.string(),
  salesCodeId: z.string(),
  salesCodePrimaryId: z.string(),
  salesCodeTitle: z.string(),
  salesCodeShortName: z.string(),
  salesGroupId: z.string(),
  salesGroupName: z.string(),
});

export type TireStorageCreateFormValues = z.infer<typeof tireStorageCreateFormSchema>;

export function getTireStorageCreateDefaultValues(): TireStorageCreateFormValues {
  return {
    title: "",
    titleFR: "",
    count: null,
    pricingType: "perTire",
    cost: 0,
    price: 0,
    inspectionId: "",
    inspectionName: "",
    isTaxable: true,
    status: true,
    commissionable: true,
    displayDescOnOrder: true,
    displayHoursOnOrder: true,
    internalNotes: "",
    salesCodeId: "",
    salesCodePrimaryId: "",
    salesCodeTitle: "",
    salesCodeShortName: "",
    salesGroupId: "",
    salesGroupName: "",
  };
}

/** Populate form from an existing catalog item when opening in edit mode. */
export function mapCatalogItemToTireStorageFormValues(
  item: CatalogItem
): TireStorageCreateFormValues {
  return {
    title: item.title ?? "",
    titleFR: item.titleFR ?? "",
    count: typeof item.count === "number" ? item.count : null,
    pricingType: item.pricingType === "flatFee" ? "flatFee" : "perTire",
    cost: item.cost ?? 0,
    price: item.price ?? 0,
    inspectionId: item.associatedInspection?.inspectionId ?? "",
    inspectionName: item.associatedInspection?.name ?? "",
    isTaxable: item.isTaxable ?? true,
    status: item.status ?? true,
    commissionable: item.commissionable ?? true,
    displayDescOnOrder: item.displayDescOnOrder ?? true,
    displayHoursOnOrder: item.displayHoursOnOrder ?? true,
    internalNotes: item.internalNotes ?? "",
    salesCodeId: item.salesCode?.salesCodeId ?? "",
    salesCodePrimaryId: item.salesCode?.salesCodePrimaryId ?? "",
    salesCodeTitle: item.salesCode?.title ?? "",
    salesCodeShortName: item.salesCode?.shortName ?? "",
    salesGroupId: item.salesCode?.salesGroup?._id ?? "",
    salesGroupName: item.salesCode?.salesGroup?.name ?? "",
  };
}
