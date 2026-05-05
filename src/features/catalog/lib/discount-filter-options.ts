/** Values for GET /items discount list (legacy `discountOn` query param). */
export const CATALOG_DISCOUNT_ON_QUERY_VALUES = [
  "all",
  "order",
  "service",
] as const;

export type CatalogDiscountOnQueryValue = (typeof CATALOG_DISCOUNT_ON_QUERY_VALUES)[number];

/** POST /items (discount) does not accept `all`; legacy UI uses a concrete scope (discount-3.har). */
export const CATALOG_DISCOUNT_ON_CREATE_VALUES = ["order", "service", "labor", "part", "tire"] as const;

export type CatalogDiscountOnCreateValue = (typeof CATALOG_DISCOUNT_ON_CREATE_VALUES)[number];

/** Values for GET /items `discountType` filter. */
export const CATALOG_DISCOUNT_TYPE_QUERY_VALUES = ["all", "value", "percentage"] as const;

export type CatalogDiscountTypeQueryValue = (typeof CATALOG_DISCOUNT_TYPE_QUERY_VALUES)[number];

/** Multi-select in UI; maps to a single legacy `discountType` query param. */
export type CatalogDiscountTypeToggle = "value" | "percentage";

/**
 * Legacy API accepts one `discountType` at a time. Zero or two UI selections → `all`.
 */
export function discountTypeQueryFromSelections(
  selections: readonly CatalogDiscountTypeToggle[]
): CatalogDiscountTypeQueryValue {
  if (selections.length !== 1) return "all";
  const only = selections[0];
  return only ?? "all";
}
