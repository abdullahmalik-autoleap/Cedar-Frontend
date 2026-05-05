import type { CatalogItemsActiveStatusQuery } from "@/features/catalog/lib/catalog-api-types";

/** Discount list visibility (maps to legacy `activeStatus` query: all | true | false). */
export type CatalogDiscountListScope = "all" | "active" | "inactive";

export function catalogDiscountListScopeToActiveStatusQuery(
  scope: CatalogDiscountListScope
): CatalogItemsActiveStatusQuery {
  switch (scope) {
    case "all":
      return "all";
    case "active":
      return "true";
    case "inactive":
      return "false";
    default: {
      const _exhaustive: never = scope;
      return _exhaustive;
    }
  }
}

/**
 * Tires / tire storage toolbar: Active + Inactive checkboxes map to legacy `activeStatus`.
 * Both checked → all; only Active → true; only Inactive → false; neither → all.
 */
export function catalogItemStatusFromIncludeFlags(
  includeActive: boolean,
  includeInactive: boolean
): CatalogItemsActiveStatusQuery {
  if (includeActive && includeInactive) return "all";
  if (includeActive && !includeInactive) return "true";
  if (!includeActive && includeInactive) return "false";
  return "all";
}
