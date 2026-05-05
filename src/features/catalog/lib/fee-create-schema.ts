import { z } from "zod";

import type { CatalogItem } from "@/features/catalog/lib/catalog-api-types";

export const feeCreateFormSchema = z.object({
  feeValueType: z.enum(["fixed", "percent"]),
  isPassThroughTax: z.boolean(),
  associateWithItems: z.boolean(),
  title: z.string().trim().min(1, "required").max(200),
  titleFR: z.string().max(200).optional(),
  titleES: z.string().max(200).optional(),
  cost: z.number().min(0),
  price: z.number().min(0),
  defaultQty: z.number().int().min(0),
  totalCost: z.number().min(0),
  totalPrice: z.number().min(0),
  qboItemRefId: z.string().optional(),
  /** Percentage mode: catalog item search query */
  catalogItemSearch: z.string().optional(),
  /** Percentage mode: selected item id to associate */
  associatedItemId: z.string().optional(),
  /** Percentage mode: selected item title (display only) */
  associatedItemTitle: z.string().optional(),
  /** Percentage mode: selected item cost (display only) */
  associatedItemCost: z.number().optional(),
  /** Percentage mode: selected item price (display only) */
  associatedItemPrice: z.number().optional(),
  /** Item classification */
  categorySearch: z.string().optional(),
  standardCategory: z.string().optional(),
  standardSubcategory: z.string().optional(),
  standardFeeType: z.string().optional(),
  salesCode: z.string().optional(),
  isTaxable: z.boolean(),
  commissionable: z.boolean(),
  active: z.boolean(),
  displayDescOnOrder: z.boolean(),
  displayQtyPriceOnOrder: z.boolean(),
  description: z.string().max(2000).optional(),
  descriptionFR: z.string().max(2000).optional(),
  descriptionES: z.string().max(2000).optional(),
  internalNotes: z.string().max(2000).optional(),
  tags: z.array(z.object({ id: z.string(), name: z.string() })),
});

export type FeeCreateFormValues = z.infer<typeof feeCreateFormSchema>;

/** Populates the form from an existing CatalogItem for edit mode. */
export function getFeeEditDefaultValues(item: CatalogItem): FeeCreateFormValues {
  const itemRecord = item as unknown as Record<string, unknown>;
  const associatedItems = itemRecord["associatedItems"];
  const associatedItemRef = Array.isArray(associatedItems)
    ? (associatedItems as Array<{ itemId?: string }>)[0]
    : null;

  return {
    feeValueType: (item.feeValueType as "fixed" | "percent") ?? "fixed",
    isPassThroughTax: item.isPassThroughTax ?? false,
    associateWithItems: Array.isArray(associatedItems)
      ? (associatedItems as unknown[]).length > 0
      : false,
    title: item.title ?? "",
    titleFR: item.titleFR ?? "",
    titleES: item.titleES ?? "",
    cost: item.cost ?? 0,
    price: item.price ?? 0,
    defaultQty: item.count ?? 1,
    totalCost: 0,
    totalPrice: 0,
    qboItemRefId: item.qboItemRefId ?? "",
    catalogItemSearch: "",
    associatedItemId: associatedItemRef?.itemId ?? "",
    associatedItemTitle: "",
    associatedItemCost: 0,
    associatedItemPrice: 0,
    categorySearch: "",
    standardCategory: item.category?.name ?? "",
    standardSubcategory: "",
    standardFeeType: "",
    salesCode: typeof item.salesCode === "object" && item.salesCode !== null
      ? String((item.salesCode as Record<string, unknown>)["shortName"] ?? "")
      : "",
    isTaxable: item.isTaxable ?? true,
    commissionable: item.commissionable ?? true,
    active: item.status ?? true,
    displayDescOnOrder: item.displayDescOnOrder ?? true,
    displayQtyPriceOnOrder: item.displayHoursOnOrder ?? true,
    description: item.description ?? "",
    descriptionFR: item.descriptionFR ?? "",
    descriptionES: item.descriptionES ?? "",
    internalNotes: item.internalNotes ?? "",
    tags: Array.isArray(item.tags)
      ? item.tags.map((t) => ({ id: t.categoryId ?? "", name: t.name ?? "" }))
      : [],
  };
}

export function getFeeCreateDefaultValues(): FeeCreateFormValues {
  return {
    feeValueType: "fixed",
    isPassThroughTax: false,
    associateWithItems: false,
    title: "",
    titleFR: "",
    titleES: "",
    cost: 0,
    price: 0,
    defaultQty: 1,
    totalCost: 0,
    totalPrice: 0,
    qboItemRefId: "",
    catalogItemSearch: "",
    associatedItemId: "",
    associatedItemTitle: "",
    associatedItemCost: 0,
    associatedItemPrice: 0,
    categorySearch: "",
    standardCategory: "",
    standardSubcategory: "",
    standardFeeType: "",
    salesCode: "",
    isTaxable: true,
    commissionable: true,
    active: true,
    displayDescOnOrder: true,
    displayQtyPriceOnOrder: true,
    description: "",
    descriptionFR: "",
    descriptionES: "",
    internalNotes: "",
    tags: [],
  };
}
