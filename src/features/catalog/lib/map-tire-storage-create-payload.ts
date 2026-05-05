import type { CreateCatalogTireStoragePayload, TireStorageCategoryRef } from "@/features/catalog/lib/catalog-api-types";

import type { TireStorageCreateFormValues } from "./tire-storage-create-schema";

/**
 * Maps form values to the POST/PUT body expected by `/api/v1/items`
 * for `type: "tireStorageTemplate"`.
 */
export function mapTireStorageCreateFormToPayload(
  values: TireStorageCreateFormValues,
  category: TireStorageCategoryRef | null
): CreateCatalogTireStoragePayload {
  return {
    title: values.title.trim(),
    titleFR: values.titleFR.trim(),
    count: values.count,
    pricingType: values.pricingType,
    type: "tireStorageTemplate",
    associatedInspection: {
      inspectionId: values.inspectionId,
      name: values.inspectionName,
    },
    isTaxable: values.isTaxable,
    cost: values.cost,
    price: values.price,
    internalNotes: values.internalNotes,
    locationQboItemRefId: {},
    displayHoursOnOrder: values.displayHoursOnOrder,
    displayDescOnOrder: values.displayDescOnOrder,
    commissionable: values.commissionable,
    status: values.status,
    salesCode: values.salesCodeId
      ? {
          salesCodeId: values.salesCodeId,
          salesCodePrimaryId: values.salesCodePrimaryId || null,
          title: values.salesCodeTitle,
          shortName: values.salesCodeShortName,
          salesGroup: values.salesGroupId
            ? { _id: values.salesGroupId, name: values.salesGroupName }
            : undefined,
        }
      : {},
    category: category
      ? {
          _id: category._id,
          categoryId: category.categoryId,
          categoryName: category.categoryName,
          name: category.categoryName,
        }
      : {},
  };
}
