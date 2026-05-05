import { z } from "zod";

import type { CatalogItem, BundleSubItemPayload } from "@/features/catalog/lib/catalog-api-types";

// ── Schema ────────────────────────────────────────────

export const bundleSubItemRowSchema = z.object({
  /** Client-only stable row key */
  rowId: z.string(),
  itemId: z.string(),
  type: z.string(),
  title: z.string(),
  code: z.string(),
  description: z.string(),
  externalId: z.string(),
  isTaxable: z.boolean(),
  stocked: z.boolean(),
  commissionable: z.boolean(),
  costEstimatedHours: z.number(),
  displayHoursOnOrder: z.boolean(),
  displayDescOnOrder: z.boolean(),
  isPassThroughTax: z.boolean(),
  qboItemRefId: z.string(),
  cost: z.number().min(0),
  price: z.number().min(0),
  count: z.number().min(1),
  category: z.record(z.string(), z.unknown()),
  salesCode: z.unknown(),
  tags: z.array(z.unknown()),
});

export const bundleCreateFormSchema = z.object({
  title: z.string().min(1, "Required"),
  titleFR: z.string(),
  description: z.string(),
  descriptionFR: z.string(),
  externalId: z.string(),
  status: z.boolean(),
  flatRate: z.number().min(0),
  displayDescOnOrder: z.boolean(),
  displayHoursOnOrder: z.boolean(),
  subItems: z.array(bundleSubItemRowSchema),
});

export type BundleSubItemRow = z.infer<typeof bundleSubItemRowSchema>;
export type BundleCreateFormValues = z.infer<typeof bundleCreateFormSchema>;

// ── Empty row factory ─────────────────────────────────

export function makeEmptyBundleRow(): BundleSubItemRow {
  return {
    rowId: `new-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    itemId: "",
    type: "part",
    title: "",
    code: "",
    description: "",
    externalId: "",
    isTaxable: true,
    stocked: false,
    commissionable: true,
    costEstimatedHours: 0,
    displayHoursOnOrder: true,
    displayDescOnOrder: true,
    isPassThroughTax: false,
    qboItemRefId: "",
    cost: 0,
    price: 0,
    count: 1,
    category: {} as Record<string, unknown>,
    salesCode: {} as Record<string, unknown>,
    tags: [],
  };
}

// ── Defaults ──────────────────────────────────────────

/** Returns default create values with one pre-populated empty row. */
export function getBundleCreateDefaultValues(): BundleCreateFormValues {
  return {
    title: "",
    titleFR: "",
    description: "",
    descriptionFR: "",
    externalId: "",
    status: true,
    flatRate: 0,
    displayDescOnOrder: false,
    displayHoursOnOrder: false,
    subItems: [makeEmptyBundleRow()],
  };
}

/** Map an existing bundle CatalogItem back to form values for edit mode. */
export function mapCatalogItemToBundleFormValues(item: CatalogItem): BundleCreateFormValues {
  const raw = item as unknown as Record<string, unknown>;
  const subItemsRaw = Array.isArray(raw.subItems) ? (raw.subItems as BundleSubItemPayload[]) : [];

  return {
    title: item.title ?? "",
    titleFR: item.titleFR ?? "",
    description: item.description ?? "",
    descriptionFR: item.descriptionFR ?? "",
    externalId: item.externalId ?? "",
    status: item.status ?? true,
    flatRate: typeof raw.flatRate === "number"
      ? raw.flatRate
      : typeof raw.flatRate === "string"
        ? parseFloat(raw.flatRate) || 0
        : 0,
    displayDescOnOrder: item.displayDescOnOrder ?? false,
    displayHoursOnOrder: item.displayHoursOnOrder ?? false,
    subItems: subItemsRaw.length > 0
      ? subItemsRaw.map((si, idx) => ({
          rowId: si.itemId ? `${si.itemId}-${idx}` : `row-${idx}`,
          itemId: si.itemId ?? "",
          type: si.type ?? "part",
          title: si.title ?? "",
          code: si.code ?? "",
          description: si.description ?? "",
          externalId: si.externalId ?? "",
          isTaxable: si.isTaxable ?? true,
          stocked: si.stocked ?? false,
          commissionable: si.commissionable ?? true,
          costEstimatedHours: si.costEstimatedHours ?? 0,
          displayHoursOnOrder: si.displayHoursOnOrder ?? true,
          displayDescOnOrder: si.displayDescOnOrder ?? true,
          isPassThroughTax: si.isPassThroughTax ?? false,
          qboItemRefId: si.qboItemRefId ?? "",
          cost: si.cost ?? 0,
          price: si.price ?? 0,
          count: si.count ?? 1,
          category: typeof si.category === "object" && si.category !== null
            ? (si.category as Record<string, unknown>)
            : ({} as Record<string, unknown>),
          salesCode: si.salesCode ?? ({} as Record<string, unknown>),
          tags: Array.isArray(si.tags) ? si.tags : [],
        }))
      : [makeEmptyBundleRow()],
  };
}
