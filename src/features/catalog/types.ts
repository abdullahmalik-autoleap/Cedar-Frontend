import type { CatalogItemApiType } from "@/features/catalog/lib/catalog-api-types";

/**
 * URL `?tab=` values for the catalog screen. Maps to list endpoints / item types.
 */
export type CatalogTabId =
  | "labor"
  | "parts"
  | "tires"
  | "tireStorage"
  | "hazmatFees"
  | "bundles"
  | "discounts"
  | "services"
  | "concerns"
  | "categories"
  | "salesCodes"
  | "inspections"
  | "suppliers"
  | "warranties";

/** Tabs backed by GET /items with a `type` query param. */
export type CatalogItemTabId =
  | "labor"
  | "parts"
  | "tires"
  | "tireStorage"
  | "hazmatFees"
  | "bundles"
  | "discounts";

export function tabToItemApiType(tab: CatalogItemTabId): CatalogItemApiType;
export function tabToItemApiType(tab: CatalogTabId): CatalogItemApiType | null;
export function tabToItemApiType(tab: CatalogTabId): CatalogItemApiType | null {
  switch (tab) {
    case "labor":
      return "labor";
    case "parts":
      return "part";
    case "tires":
      return "tire";
    case "tireStorage":
      return "tireStorageTemplate";
    case "hazmatFees":
      return "hazmatFee";
    case "bundles":
      return "bundle";
    case "discounts":
      return "discount";
    default:
      return null;
  }
}

export function isCatalogItemTab(tab: CatalogTabId): tab is CatalogItemTabId {
  return tabToItemApiType(tab) != null;
}
