import { z } from "zod";

import type { CatalogItem } from "@/features/catalog/lib/catalog-api-types";

export const partCreateFormSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    titleFR: z.string().max(200).optional(),
    titleES: z.string().max(200).optional(),
    code: z.string().max(50).optional(),
    defaultQty: z.number().int(),
    cost: z.number(),
    price: z.number(),
    markUp: z.number(),
    status: z.boolean(),
    isTaxable: z.boolean(),
    displayHoursOnOrder: z.boolean(),
    displayDescOnOrder: z.boolean(),
    commissionable: z.boolean(),
    description: z.string().max(2000).optional(),
    descriptionFR: z.string().max(2000).optional(),
    descriptionES: z.string().max(2000).optional(),
    notes: z.string().max(2000).optional(),
    internalNotes: z.string().max(2000).optional(),
    qboItemRefId: z.string().optional(),
    category: z
      .object({
        _id: z.string().optional(),
        name: z.string().optional(),
        categoryId: z.string().optional(),
        categoryName: z.string().optional(),
        subCategoryId: z.string().optional(),
        subCategoryName: z.string().optional(),
        subSubCategoryId: z.string().optional(),
        subSubCategoryName: z.string().optional(),
      })
      .optional(),
    salesCode: z.record(z.string(), z.unknown()).optional(),
    supplier: z
      .object({
        supplierId: z.string().optional(),
        name: z.string().optional(),
      })
      .optional(),
    pricing: z
      .object({
        pricingId: z.string().optional(),
        pricingRuleId: z.string().optional(),
        name: z.string().optional(),
      })
      .optional(),
    partSpecification: z
      .object({
        brand: z
          .object({
            id: z.string().optional(),
            name: z.string().optional(),
          })
          .optional(),
        productLine: z
          .object({
            id: z.string().optional(),
            name: z.string().optional(),
          })
          .optional(),
      })
      .optional(),
    hasCore: z.boolean(),
    coreCost: z.number(),
    maxQuantity: z.number(),
    restockLevel: z.number(),
    tags: z.array(
      z.object({
        _id: z.string(),
        categoryId: z.string().optional(),
        name: z.string().optional(),
      })
    ),
  })
  .superRefine((data, ctx) => {
    if (Number.isNaN(data.defaultQty) || data.defaultQty < 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["defaultQty"],
        message: "partCreateDefaultQtyError",
      });
    }
    if (Number.isNaN(data.cost) || data.cost < 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["cost"],
        message: "partCreateCostError",
      });
    }
    if (Number.isNaN(data.price) || data.price < 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["price"],
        message: "partCreatePriceError",
      });
    }
    if (data.hasCore && (Number.isNaN(data.coreCost) || data.coreCost < 0)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["coreCost"],
        message: "partCreateCoreCostError",
      });
    }
  });

export type PartCreateFormValues = z.infer<typeof partCreateFormSchema>;

interface PartCreateDefaultValuesOptions {
  defaultTaxable?: boolean;
  item?: CatalogItem | null;
  shopId?: string | null;
}

function normalizeNumber(value: number | string | null | undefined, fallback: number): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function computeMarkup(cost: number, price: number): number {
  if (cost <= 0) return 0;
  const markUp = ((price - cost) / cost) * 100;
  return Number.isFinite(markUp) ? markUp : 0;
}

function normalizeSalesCode(value: CatalogItem["salesCode"]): Record<string, unknown> {
  if (!value) return {};
  return {
    ...(value.salesCodeId ? { salesCodeId: value.salesCodeId } : {}),
    ...(value.salesCodePrimaryId ? { salesCodePrimaryId: value.salesCodePrimaryId } : {}),
    ...(value.title ? { title: value.title } : {}),
    ...(value.shortName ? { shortName: value.shortName } : {}),
    ...(value.salesGroup ? { salesGroup: value.salesGroup } : {}),
  };
}

function normalizePricing(value: CatalogItem["pricing"]): PartCreateFormValues["pricing"] {
  if (!value) return undefined;
  return {
    pricingId: value.pricingId ?? undefined,
    pricingRuleId: value.pricingRuleId ?? undefined,
    ...(value.name ? { name: value.name } : {}),
  };
}

function normalizePartSpecification(
  value: CatalogItem["partSpecification"]
): PartCreateFormValues["partSpecification"] {
  if (!value) return undefined;
  return {
    ...(value.brand
      ? {
          brand: {
            id: value.brand.id ?? undefined,
            name: value.brand.name ?? undefined,
          },
        }
      : {}),
    ...(value.productLine
      ? {
          productLine: {
            id: value.productLine.id ?? undefined,
            name: value.productLine.name ?? undefined,
          },
        }
      : {}),
  };
}

function normalizeTags(value: CatalogItem["tags"]): PartCreateFormValues["tags"] {
  return (value ?? []).filter((tag): tag is { _id: string; categoryId?: string; name?: string } =>
    Boolean(tag._id)
  );
}

export function getPartCreateDefaultValues(
  options?: PartCreateDefaultValuesOptions
): PartCreateFormValues {
  const defaults: PartCreateFormValues = {
    title: "",
    titleFR: "",
    titleES: "",
    code: "",
    defaultQty: 1,
    cost: 0,
    price: 0,
    markUp: 0,
    status: true,
    isTaxable: options?.defaultTaxable ?? true,
    displayHoursOnOrder: true,
    displayDescOnOrder: true,
    commissionable: true,
    description: "",
    descriptionFR: "",
    descriptionES: "",
    notes: "",
    internalNotes: "",
    qboItemRefId: "",
    category: undefined,
    salesCode: {},
    supplier: undefined,
    pricing: undefined,
    partSpecification: undefined,
    hasCore: false,
    coreCost: 0,
    maxQuantity: 0,
    restockLevel: 0,
    tags: [],
  };

  if (!options?.item) return defaults;

  const { item, shopId } = options;
  const shopDetail = item.shopDetails?.find((entry) => entry.shopId === shopId);
  const cost = normalizeNumber(item.cost, defaults.cost);
  const price = normalizeNumber(item.price, defaults.price);
  const code = item.code?.trim() || item.partsTechDetails?.partNumber?.trim() || "";
  const qboItemRefId = item.externalId ?? item.qboId ?? "";

  return {
    ...defaults,
    title: item.title?.trim() ?? "",
    titleFR: item.titleFR ?? "",
    titleES: item.titleES ?? "",
    code,
    defaultQty: Math.max(1, Math.round(normalizeNumber(item.count, defaults.defaultQty))),
    cost,
    price,
    markUp: computeMarkup(cost, price),
    status: item.status ?? defaults.status,
    isTaxable: item.isTaxable ?? defaults.isTaxable,
    displayHoursOnOrder: item.displayHoursOnOrder ?? defaults.displayHoursOnOrder,
    displayDescOnOrder: item.displayDescOnOrder ?? defaults.displayDescOnOrder,
    commissionable: item.commissionable ?? defaults.commissionable,
    description: item.description ?? "",
    descriptionFR: item.descriptionFR ?? "",
    descriptionES: item.descriptionES ?? "",
    notes: item.notes ?? "",
    internalNotes: item.internalNotes ?? "",
    qboItemRefId,
    category: item.category,
    salesCode: normalizeSalesCode(item.salesCode),
    supplier: item.supplier
      ? {
          supplierId: item.supplier.supplierId ?? undefined,
          name: item.supplier.name ?? undefined,
        }
      : undefined,
    pricing: normalizePricing(shopDetail?.pricing ?? item.pricing),
    partSpecification: normalizePartSpecification(item.partSpecification),
    hasCore: item.hasCore ?? defaults.hasCore,
    coreCost:
      typeof item.coreCost === "number"
        ? item.coreCost
        : Number.isFinite(Number(item.coreCost))
          ? Number(item.coreCost)
          : defaults.coreCost,
    maxQuantity: shopDetail?.maxQuantity ?? item.maxQuantity ?? defaults.maxQuantity,
    restockLevel: shopDetail?.restockLevel ?? item.restockLevel ?? defaults.restockLevel,
    tags: normalizeTags(item.tags),
  };
}

