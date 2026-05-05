import type {
  CatalogWarrantyBrandProductGroups,
  CatalogWarrantyItemType,
  CatalogWarrantyPricingConfig,
  CatalogWarrantyRow,
} from "@/features/catalog/lib/catalog-api-types";

const EM_DASH = "—";

const USD = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const NUM = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

export function formatWarrantyMoney(value: number): string {
  return USD.format(value);
}

export function formatWarrantyPercent(value: number): string {
  return `${NUM.format(value)}%`;
}

/** Resolve the row's effective item type from the new and legacy shapes. */
export function resolveWarrantyItemType(
  row: CatalogWarrantyRow
): CatalogWarrantyItemType | null {
  if (row.itemType === "part" || row.itemType === "tire") return row.itemType;
  const legacy = row.warrantyType?.trim().toLowerCase();
  if (legacy === "part") return "part";
  if (legacy === "tire") return "tire";
  return null;
}

/** Resolve effective active flag from the new + legacy shapes (defaults to active). */
export function resolveWarrantyIsActive(row: CatalogWarrantyRow): boolean {
  if (typeof row.isActive === "boolean") return row.isActive;
  if (typeof row.isInActive === "boolean") return !row.isInActive;
  return true;
}

/** "Exhaust Muffler", "Passenger tire", "Light Truck/SUV"… falls back to em dash. */
export function formatWarrantyCoveragePrimary(row: CatalogWarrantyRow): string {
  const name = row.partType?.name?.trim();
  return name && name.length > 0 ? name : EM_DASH;
}

export interface WarrantyBrandScopeFormatOptions {
  /** Max single-mode names to show before collapsing into "+N more". Defaults to 3. */
  singleVisibleLimit?: number;
}

/**
 * "All brands" / "All brands except Big O" / "Michelin, Goodyear" / "Michelin, Goodyear, Continental +2 more".
 */
export function formatWarrantyBrandScope(
  groups: CatalogWarrantyBrandProductGroups | undefined,
  options: WarrantyBrandScopeFormatOptions = {}
): string {
  if (!groups) return EM_DASH;
  if (groups.mode === "allBrands") return "All brands";
  if (groups.mode === "allExceptOne") {
    const name = groups.excludedBrand?.trim();
    if (!name) return "All brands except —";
    return `All brands except ${name}`;
  }

  const limit = options.singleVisibleLimit ?? 3;
  const names = (groups.groups ?? [])
    .map((g) => g.brandName?.trim())
    .filter((n): n is string => Boolean(n && n.length > 0));
  if (names.length === 0) return EM_DASH;
  if (names.length <= limit) return names.join(", ");
  const visible = names.slice(0, limit).join(", ");
  return `${visible} +${names.length - limit} more`;
}

export interface WarrantyPricingDisplay {
  /** Main, mono-spaced label e.g. "1.5% of retail" or "$49.99 / tire". */
  primary: string;
  /** Optional muted bounds suffix e.g. "(min $1, max $40)". */
  bounds: string | null;
}

export interface WarrantyPricingFormatOptions {
  /** Unit suffix used for fixed-mode pricing. Defaults to "tire" for back-compat. */
  unit?: "tire" | "part";
}

/**
 * Format the pricing column. Bounds string is returned separately so the
 * cell can render it in muted text alongside the primary value.
 */
export function formatWarrantyPricing(
  pricing: CatalogWarrantyPricingConfig | undefined,
  options: WarrantyPricingFormatOptions = {}
): WarrantyPricingDisplay | null {
  if (!pricing) return null;

  if (pricing.mode === "fixed") {
    const unit = options.unit ?? "tire";
    return {
      primary: `${formatWarrantyMoney(pricing.amount)} / ${unit}`,
      bounds: null,
    };
  }

  const primary = `${formatWarrantyPercent(pricing.rate)} of retail`;
  const min = pricing.min;
  const max = pricing.max;
  const parts: string[] = [];
  if (min != null) parts.push(`min ${formatWarrantyMoney(min)}`);
  if (max != null) parts.push(`max ${formatWarrantyMoney(max)}`);
  return {
    primary,
    bounds: parts.length > 0 ? `(${parts.join(", ")})` : null,
  };
}

/** Sentinel value used in seed/UI to mean "Lifetime replacement" (no expiry). */
export const WARRANTY_LIFETIME_MONTHS = 999;

/**
 * "36 mo replacement" or "60 mo replacement · 36 mo prorated". Em dash when missing.
 * Returns "Lifetime replacement" when `replacementMonths === WARRANTY_LIFETIME_MONTHS`.
 */
export function formatWarrantyTerms(
  replacementMonths: number | null | undefined,
  proratedMonths: number | null | undefined
): string {
  if (typeof replacementMonths !== "number" || replacementMonths <= 0) return EM_DASH;
  let text =
    replacementMonths >= WARRANTY_LIFETIME_MONTHS
      ? "Lifetime replacement"
      : `${replacementMonths} mo replacement`;
  if (typeof proratedMonths === "number" && proratedMonths > 0) {
    text += ` · ${proratedMonths} mo prorated`;
  }
  return text;
}

/**
 * Brand-scope flattened for the grid card "COVERS" footer. Returns either a
 * single descriptor pill (allBrands / allExceptOne / empty / no scope) or a
 * capped list of brand names with an overflow count.
 */
export type WarrantyBrandPills =
  | { kind: "single"; label: string }
  | { kind: "list"; names: string[]; overflow: number };

export function formatWarrantyBrandPills(
  groups: CatalogWarrantyBrandProductGroups | undefined,
  options: { listVisibleLimit?: number; allBrandsLabel?: string; exceptLabel?: (name: string) => string } = {}
): WarrantyBrandPills {
  const { listVisibleLimit = 3, allBrandsLabel = "All brands", exceptLabel } = options;

  if (!groups) return { kind: "single", label: allBrandsLabel };

  if (groups.mode === "allBrands") return { kind: "single", label: allBrandsLabel };

  if (groups.mode === "allExceptOne") {
    const name = groups.excludedBrand?.trim();
    const label = name && exceptLabel ? exceptLabel(name) : `All brands except ${name ?? ""}`.trim();
    return { kind: "single", label };
  }

  const names = (groups.groups ?? [])
    .map((g) => g.brandName?.trim())
    .filter((n): n is string => Boolean(n && n.length > 0));

  if (names.length === 0) return { kind: "single", label: allBrandsLabel };

  if (names.length <= listVisibleLimit) return { kind: "list", names, overflow: 0 };

  return {
    kind: "list",
    names: names.slice(0, listVisibleLimit),
    overflow: names.length - listVisibleLimit,
  };
}

export interface WarrantyTermsParts {
  /** Primary line e.g. "24 mo replacement" or "Lifetime replacement". Null when missing. */
  replacement: string | null;
  /** Optional secondary line e.g. "12 mo prorated". Null when prorated is 0/missing. */
  prorated: string | null;
}

/**
 * Split form of {@link formatWarrantyTerms} for two-line cell rendering.
 */
export function formatWarrantyTermsParts(
  replacementMonths: number | null | undefined,
  proratedMonths: number | null | undefined
): WarrantyTermsParts {
  if (typeof replacementMonths !== "number" || replacementMonths <= 0) {
    return { replacement: null, prorated: null };
  }
  const replacement =
    replacementMonths >= WARRANTY_LIFETIME_MONTHS
      ? "Lifetime replacement"
      : `${replacementMonths} mo replacement`;
  const prorated =
    typeof proratedMonths === "number" && proratedMonths > 0
      ? `${proratedMonths} mo prorated`
      : null;
  return { replacement, prorated };
}
