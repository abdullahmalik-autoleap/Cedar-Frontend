/**
 * `itemType` query for GET /codeMaster/list on the Categories tab (legacy catalog).
 */
export type CategoryCatalogItemFilter = "part" | "tire" | "labor" | "hazmatFee" | "discount";

export const CATEGORY_CATALOG_ITEM_FILTERS: readonly CategoryCatalogItemFilter[] = [
  "part",
  "tire",
  "labor",
  "hazmatFee",
  "discount",
] as const;
