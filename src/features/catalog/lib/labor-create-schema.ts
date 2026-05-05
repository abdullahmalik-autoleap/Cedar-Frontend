import { z } from "zod";

import type { CatalogItem } from "@/features/catalog/lib/catalog-api-types";

export const laborCreateFormSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    titleFR: z.string().max(200).optional(),
    titleES: z.string().max(200).optional(),
    code: z.string().max(50).optional(),
    pricingId: z.string().optional(),
    billRate: z.number(),
    billableHours: z.number(),
    costRate: z.number(),
    costEstimatedHours: z.number(),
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
      })
      .optional(),
    tags: z.array(
      z.object({
        _id: z.string(),
        categoryId: z.string().optional(),
        name: z.string().optional(),
      })
    ),
  })
  .superRefine((data, ctx) => {
    if (Number.isNaN(data.billRate) || data.billRate < 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["billRate"],
        message: "billRateRequired",
      });
    }

    if (Number.isNaN(data.billableHours) || data.billableHours < 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["billableHours"],
        message: "billableHoursRequired",
      });
    }

    if (Number.isNaN(data.costRate) || data.costRate < 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["costRate"],
        message: "costRateInvalid",
      });
    }

    if (Number.isNaN(data.costEstimatedHours) || data.costEstimatedHours < 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["costEstimatedHours"],
        message: "costEstimatedHoursInvalid",
      });
    }
  });

export type LaborCreateFormValues = z.infer<typeof laborCreateFormSchema>;

export function hasLaborEstimatedHoursWarning(values: Pick<LaborCreateFormValues, "costEstimatedHours" | "billableHours">): boolean {
  return values.costEstimatedHours > values.billableHours;
}

interface LaborCreateDefaultValuesOptions {
  defaultBillRate?: number;
  defaultPricingId?: string;
  item?: CatalogItem;
}

function normalizeNumber(value: number | string | null | undefined, fallback: number): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function normalizeTags(value: CatalogItem["tags"]): LaborCreateFormValues["tags"] {
  return (value ?? []).filter((tag): tag is { _id: string; categoryId?: string; name?: string } =>
    Boolean(tag?._id)
  );
}

export function getLaborCreateDefaultValues(
  options?: LaborCreateDefaultValuesOptions
): LaborCreateFormValues {
  const defaults: LaborCreateFormValues = {
    title: "",
    titleFR: "",
    titleES: "",
    code: "",
    pricingId: options?.defaultPricingId ?? "",
    billRate: options?.defaultBillRate ?? 0,
    billableHours: 1,
    costRate: 0,
    costEstimatedHours: 1,
    status: true,
    isTaxable: true,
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
    tags: [],
  };

  if (!options?.item) return defaults;

  const { item } = options;

  return {
    ...defaults,
    title: item.title?.trim() ?? "",
    titleFR: item.titleFR ?? "",
    titleES: item.titleES ?? "",
    code: item.code?.trim() ?? "",
    billRate: normalizeNumber(item.billRate, defaults.billRate),
    billableHours: normalizeNumber(item.billableHours, defaults.billableHours),
    costRate: normalizeNumber(item.costRate, defaults.costRate),
    costEstimatedHours: normalizeNumber(item.costEstimatedHours, defaults.costEstimatedHours),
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
    qboItemRefId: item.externalId ?? item.qboId ?? "",
    category: item.category,
    tags: normalizeTags(item.tags),
  };
}
