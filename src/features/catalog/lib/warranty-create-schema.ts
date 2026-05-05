import { z } from "zod";

import type { CatalogWarrantyRow } from "@/features/catalog/lib/catalog-api-types";

import { WARRANTY_BRAND_OPTIONS } from "./warranty-brands";
import { findPartTireOptionByName } from "./warranty-part-tire-options";

export const WARRANTY_ITEM_TYPES = ["part", "tire"] as const;
export type WarrantyItemType = (typeof WARRANTY_ITEM_TYPES)[number];

export const WARRANTY_BRAND_SCOPES = ["all", "exclude", "include"] as const;
export type WarrantyBrandScope = (typeof WARRANTY_BRAND_SCOPES)[number];

export const WARRANTY_PRICING_KINDS = ["flat", "percent"] as const;
export type WarrantyPricingKind = (typeof WARRANTY_PRICING_KINDS)[number];

export const WARRANTY_ADJUSTMENT_HANDLINGS = ["writeOff", "returns"] as const;
export type WarrantyAdjustmentHandling = (typeof WARRANTY_ADJUSTMENT_HANDLINGS)[number];

/**
 * Adjustment handling is configured per redemption scenario. Each scenario
 * gets its own write-off vs. send-to-returns decision so a single plan can,
 * for example, write-off in-house TPP redemptions while sending ABS-driven
 * adjustments back through returns.
 */
export const WARRANTY_ADJUSTMENT_SCENARIOS = [
  "inHouseTpp",
  "absTpp",
  "customerSatisfaction",
] as const;
export type WarrantyAdjustmentScenario = (typeof WARRANTY_ADJUSTMENT_SCENARIOS)[number];

export type WarrantyAdjustmentMatrix = Record<
  WarrantyAdjustmentScenario,
  WarrantyAdjustmentHandling
>;

const optionalNonNegative = z
  .union([
    z
      .number({ error: "Must be a number" })
      .nonnegative("Must be 0 or greater"),
    z.literal(""),
    z.null(),
    z.undefined(),
  ])
  .transform((value) => {
    if (value === "" || value == null) return null;
    if (typeof value === "number" && Number.isNaN(value)) return null;
    return value;
  });

export const warrantyCreateFormSchema = z
  .object({
    name: z.string().trim().min(1, "Plan name is required"),
    itemType: z.enum(WARRANTY_ITEM_TYPES),
    partTireTypeId: z.string().nullable(),
    taxable: z.boolean(),
    active: z.boolean(),

    brandScope: z.enum(WARRANTY_BRAND_SCOPES),
    brandIds: z.array(z.string()),

    pricingKind: z.enum(WARRANTY_PRICING_KINDS),
    flatAmount: z
      .union([
        z.number({ error: "Enter an amount" }).nonnegative("Must be 0 or greater"),
        z.literal(""),
        z.null(),
        z.undefined(),
      ])
      .transform((value) => {
        if (value === "" || value == null) return null;
        if (typeof value === "number" && Number.isNaN(value)) return null;
        return value;
      }),
    percentRate: z
      .union([
        z
          .number({ error: "Enter a rate" })
          .min(0, "Must be between 0 and 100")
          .max(100, "Must be between 0 and 100"),
        z.literal(""),
        z.null(),
        z.undefined(),
      ])
      .transform((value) => {
        if (value === "" || value == null) return null;
        if (typeof value === "number" && Number.isNaN(value)) return null;
        return value;
      }),
    percentMin: optionalNonNegative,
    percentMax: optionalNonNegative,

    replacementMonths: z
      .number({ error: "Enter a number" })
      .int("Whole months only")
      .min(1, "At least 1 month"),
    proratedMonths: z
      .number({ error: "Enter a number" })
      .int("Whole months only")
      .min(0, "0 or greater"),

    adjustmentHandling: z.object({
      inHouseTpp: z.enum(WARRANTY_ADJUSTMENT_HANDLINGS),
      absTpp: z.enum(WARRANTY_ADJUSTMENT_HANDLINGS),
      customerSatisfaction: z.enum(WARRANTY_ADJUSTMENT_HANDLINGS),
    }),
  })
  .superRefine((data, ctx) => {
    if (data.brandScope !== "all" && data.brandIds.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["brandIds"],
        message: "Pick at least one brand",
      });
    }

    if (data.pricingKind === "flat") {
      if (data.flatAmount == null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["flatAmount"],
          message: "Enter a per-tire amount",
        });
      }
    } else {
      if (data.percentRate == null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["percentRate"],
          message: "Enter a rate %",
        });
      }
      if (data.percentMin != null && data.percentMax != null && data.percentMin > data.percentMax) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["percentMax"],
          message: "Maximum must be greater than or equal to minimum",
        });
      }
    }
  });

export type WarrantyCreateFormValues = z.infer<typeof warrantyCreateFormSchema>;

export function getWarrantyCreateDefaultValues(): WarrantyCreateFormValues {
  return {
    name: "",
    itemType: "tire",
    partTireTypeId: null,
    taxable: true,
    active: true,
    brandScope: "all",
    brandIds: [],
    pricingKind: "percent",
    flatAmount: null,
    percentRate: 1.5,
    percentMin: 1,
    percentMax: 40,
    replacementMonths: 36,
    proratedMonths: 0,
    adjustmentHandling: {
      inHouseTpp: "writeOff",
      absTpp: "returns",
      customerSatisfaction: "writeOff",
    },
  };
}

/**
 * Build edit-mode defaults from an existing warranty row.
 *
 * Maps the row's `pricingConfig` and `brandProductGroups` discriminated unions
 * back to the form's flatter shape. Falls back to sensible defaults for any
 * field the row doesn't carry so this works for partially-populated rows.
 */
export function getWarrantyEditDefaultValues(row: CatalogWarrantyRow): WarrantyCreateFormValues {
  const base = getWarrantyCreateDefaultValues();

  const itemType: WarrantyItemType =
    row.itemType === "part" || row.warrantyType?.toLowerCase() === "part" ? "part" : "tire";

  const known = new Set(WARRANTY_BRAND_OPTIONS.map((b) => b.id));
  const knownByName = new Map(
    WARRANTY_BRAND_OPTIONS.map((b) => [b.name.toLowerCase(), b.id])
  );

  function resolveBrandId(group: { brandId?: string; brandName?: string }): string | null {
    if (group.brandId && known.has(group.brandId)) return group.brandId;
    if (group.brandName) {
      const id = knownByName.get(group.brandName.toLowerCase());
      if (id) return id;
    }
    return null;
  }

  let brandScope: WarrantyBrandScope = "all";
  let brandIds: string[] = [];
  const groups = row.brandProductGroups;
  if (groups?.mode === "allExceptOne") {
    brandScope = "exclude";
    const id = resolveBrandId({
      brandId: groups.excludedBrandId,
      brandName: groups.excludedBrand,
    });
    if (id) brandIds = [id];
  } else if (groups?.mode === "single") {
    brandScope = "include";
    brandIds = (groups.groups ?? [])
      .map((g) => resolveBrandId(g))
      .filter((id): id is string => Boolean(id));
  }

  const pricing = row.pricingConfig;
  const pricingKind: WarrantyPricingKind = pricing?.mode === "fixed" ? "flat" : "percent";
  const flatAmount = pricing?.mode === "fixed" ? pricing.amount : null;
  const percentRate = pricing?.mode === "percentage" ? pricing.rate : base.percentRate;
  const percentMin = pricing?.mode === "percentage" ? pricing.min ?? null : null;
  const percentMax = pricing?.mode === "percentage" ? pricing.max ?? null : null;

  // Prefer the persisted id; fall back to a name-based lookup against the
  // canonical option catalog so seeded/legacy rows that only carry the
  // category name still preselect the correct dropdown option.
  const partTireTypeId =
    row.partType?.id ??
    (row.partType?.name ? findPartTireOptionByName(row.partType.name)?.id ?? null : null);

  return {
    ...base,
    name: row.title?.trim() ?? "",
    itemType,
    partTireTypeId,
    taxable: row.taxable ?? base.taxable,
    active: typeof row.isActive === "boolean" ? row.isActive : !row.isInActive,
    brandScope,
    brandIds,
    pricingKind,
    flatAmount,
    percentRate,
    percentMin,
    percentMax,
    replacementMonths: row.replacementPeriodMonths ?? base.replacementMonths,
    proratedMonths: row.proratedPeriodMonths ?? base.proratedMonths,
    // Legacy rows carry a single `adjustmentHandling` value rather than the
    // per-scenario matrix. Seed every scenario with that legacy value so the
    // edit form opens with the user's previous choice prefilled across all
    // scenarios; once they save, the per-scenario picks are persisted.
    adjustmentHandling: ((): WarrantyAdjustmentMatrix => {
      const legacy: WarrantyAdjustmentHandling =
        row.adjustmentHandling === "returns" ? "returns" : "writeOff";
      return {
        inHouseTpp: legacy,
        absTpp: legacy,
        customerSatisfaction: legacy,
      };
    })(),
  };
}
