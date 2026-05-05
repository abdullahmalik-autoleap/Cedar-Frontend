import type { CatalogItem } from "./mock-types";

export const SERVICE_ADD_TYPE_FILTERS = ["all", "part", "labor", "fee", "discount"] as const;

export type ServiceAddTypeFilter = (typeof SERVICE_ADD_TYPE_FILTERS)[number];

export interface ServiceAddCatalogRow {
  id: string;
  catalogKind: "part" | "labor" | "fee" | "discount";
  lineItemType: "part" | "labor" | "fee" | "discount";
  title: string;
  titleFr?: string;
  code?: string;
  brand?: string;
  categoryId?: string;
  onHandQty?: number;
  defaultQty?: number;
  cost?: number;
  unitPrice: number;
  isTaxable: boolean;
  discountOn?: string;
  discountType?: "percentage" | "value";
  discountValue?: number;
  source: CatalogItem;
}
