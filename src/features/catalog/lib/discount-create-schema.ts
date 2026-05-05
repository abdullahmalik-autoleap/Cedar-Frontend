import { z } from "zod";

import type { CatalogItem } from "@/features/catalog/lib/catalog-api-types";

export const discountCreateFormSchema = z
  .object({
    discountOn: z.enum(["order", "service"]),
    title: z.string().trim().min(1).max(200),
    titleFR: z.string().max(200).optional(),
    titleES: z.string().max(200).optional(),
    discountType: z.enum(["percentage", "value"]),
    discountValue: z.number(),
    standardCategoryId: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    active: z.boolean(),
    isTaxable: z.boolean(),
    displayDescOnOrder: z.boolean(),
    qboItemRefId: z.string().optional(),
    description: z.string().max(2000).optional(),
    descriptionFR: z.string().max(2000).optional(),
    descriptionES: z.string().max(2000).optional(),
    internalNotes: z.string().max(2000).optional(),
    tags: z.array(z.object({ id: z.string(), name: z.string() })),
  })
  .superRefine((data, ctx) => {
    if (Number.isNaN(data.discountValue)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["discountValue"],
        message: "required",
      });
      return;
    }
    if (data.discountType === "percentage") {
      if (data.discountValue <= 0 || data.discountValue > 100) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["discountValue"],
          message: "percentRange",
        });
      }
    } else if (data.discountValue <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["discountValue"],
        message: "positive",
      });
    }
  });

export type DiscountCreateFormValues = z.infer<typeof discountCreateFormSchema>;

export function getDiscountCreateDefaultValues(): DiscountCreateFormValues {
  return {
    discountOn: "order",
    title: "",
    titleFR: "",
    titleES: "",
    discountType: "percentage",
    discountValue: 10,
    standardCategoryId: "",
    startDate: "",
    endDate: "",
    active: true,
    isTaxable: false,
    displayDescOnOrder: true,
    qboItemRefId: "",
    description: "",
    descriptionFR: "",
    descriptionES: "",
    internalNotes: "",
    tags: [],
  };
}

/** Convert an API date string `YYYY-MM-DD HH:mm` → HTML date input `YYYY-MM-DD`. */
function apiDateToInputDate(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw.slice(0, 10); // take YYYY-MM-DD portion
}

/** Populate form values from an existing discount item for the edit flow. */
export function getDiscountEditDefaultValues(item: CatalogItem): DiscountCreateFormValues {
  const discountOn = item.discountOn === "service" ? "service" : "order";
  const discountType = item.discountType === "value" ? "value" : "percentage";
  const rawValue = item.discountValue;
  const discountValue =
    rawValue != null ? (typeof rawValue === "string" ? parseFloat(rawValue) : Number(rawValue)) : 0;

  const tags = Array.isArray(item.tags)
    ? item.tags
        .map((t) => {
          const rec = t as Record<string, unknown>;
          const id = String(rec.categoryId ?? rec._id ?? "");
          const name = String(rec.name ?? "");
          return id && name ? { id, name } : null;
        })
        .filter((t): t is { id: string; name: string } => t !== null)
    : [];

  return {
    discountOn,
    title: item.title?.trim() ?? "",
    titleFR: (item.titleFR as string | undefined)?.trim() ?? "",
    titleES: (item.titleES as string | undefined)?.trim() ?? "",
    discountType,
    discountValue: Number.isFinite(discountValue) ? discountValue : 0,
    standardCategoryId: "",
    startDate: apiDateToInputDate(item.startDate as string | undefined),
    endDate: apiDateToInputDate(item.endDate as string | undefined),
    active: item.status === true,
    isTaxable: item.isTaxable === true,
    displayDescOnOrder: item.displayDescOnOrder !== false,
    qboItemRefId: (item.qboItemRefId as string | undefined) ?? "",
    description: item.description?.trim() ?? "",
    descriptionFR: (item.descriptionFR as string | undefined)?.trim() ?? "",
    descriptionES: (item.descriptionES as string | undefined)?.trim() ?? "",
    internalNotes: (item.internalNotes as string | undefined)?.trim() ?? "",
    tags,
  };
}
