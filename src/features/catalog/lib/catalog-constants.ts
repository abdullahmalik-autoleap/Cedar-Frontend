import { DEFAULT_LIST_PAGE_SIZE } from "@/shared/lib/default-list-page-size";

import type { CatalogItemTabId, CatalogTabId } from "@/features/catalog/types";

export const CATALOG_PAGE_SIZE = DEFAULT_LIST_PAGE_SIZE;

/** Legacy discount list page size (discount-3.har: `limit=15`). */
export const CATALOG_DISCOUNT_LIST_PAGE_SIZE = 15;

/**
 * Optional franchise / enterprise slug for services + inspections (legacy query param).
 * Set `NEXT_PUBLIC_AUTOLEAP_ENTERPRISE` if your tenant requires it.
 */
export function getCatalogEnterpriseParam(): string | undefined {
  const v = process.env.NEXT_PUBLIC_AUTOLEAP_ENTERPRISE?.trim();
  return v || undefined;
}

export interface CatalogTabDef {
  id: CatalogTabId;
  labelKey: string;
}

/** Order matches typical legacy catalog nav. */
export const CATALOG_TAB_DEFS: CatalogTabDef[] = [
  { id: "labor", labelKey: "tabLabor" },
  { id: "parts", labelKey: "tabParts" },
  { id: "tires", labelKey: "tabTires" },
  { id: "tireStorage", labelKey: "tabTireStorage" },
  { id: "hazmatFees", labelKey: "tabHazmatFees" },
  { id: "bundles", labelKey: "tabBundles" },
  { id: "discounts", labelKey: "tabDiscounts" },
  { id: "services", labelKey: "tabServices" },
  { id: "concerns", labelKey: "tabConcerns" },
  { id: "categories", labelKey: "tabCategories" },
  { id: "salesCodes", labelKey: "tabSalesCodes" },
  { id: "inspections", labelKey: "tabInspections" },
  { id: "suppliers", labelKey: "tabSuppliers" },
  { id: "warranties", labelKey: "tabWarranties" },
];

const TAB_IDS = new Set<CatalogTabId>(CATALOG_TAB_DEFS.map((d) => d.id));

export function parseCatalogTab(raw: string | null | undefined): CatalogTabId {
  if (raw && TAB_IDS.has(raw as CatalogTabId)) return raw as CatalogTabId;
  return "labor";
}

/** Default `sort` query for GET /items (legacy app conventions). */
export function defaultSortForCatalogItemTab(tab: CatalogItemTabId): string {
  if (tab === "bundles") return "status";
  if (tab === "discounts") return "discountOn";
  if (tab === "parts") return "_id";
  if (tab === "tires") return "_id";
  return "title";
}
