import type {
  CatalogWarrantyBrandProductGroups,
  CatalogWarrantyItemType,
  CatalogWarrantyPartType,
  CatalogWarrantyPricingConfig,
  CatalogWarrantyRow,
} from "@/features/catalog/lib/catalog-api-types";

import { findPartTireOptionByName } from "./warranty-part-tire-options";
import {
  WARRANTY_LIFETIME_MONTHS,
  resolveWarrantyIsActive,
  resolveWarrantyItemType,
} from "./warranty-row-formatters";

/**
 * UI-only seed data layered on top of warranty rows that the BFF returns
 * without the rich pricing/coverage/terms shape. The catalog list looks
 * "broken" (em-dashes everywhere) when the legacy endpoint omits these
 * fields, so we deterministically fill any missing field from a fixed
 * profile pool keyed by a stable hash of `_id`. Real backend values are
 * always preserved — we only fill what's missing.
 *
 * Remove the `withWarrantyDemoSeed` call site once the BFF returns the
 * canonical shape (`pricingConfig`, `brandProductGroups`, etc.).
 */

interface SeedProfile {
  itemType: CatalogWarrantyItemType;
  partTypeName: string;
  brandProductGroups: CatalogWarrantyBrandProductGroups;
  pricingConfig: CatalogWarrantyPricingConfig;
  replacementPeriodMonths: number;
  proratedPeriodMonths?: number;
  taxable?: boolean;
  isActive?: boolean;
  autoAddEligible?: boolean;
}

function singleBrands(...names: string[]): CatalogWarrantyBrandProductGroups {
  return {
    mode: "single",
    groups: names.map((brandName) => ({ brandName })),
  };
}

const SEED_PROFILES: ReadonlyArray<SeedProfile> = [
  // 0 — Canonical TPP: percentage with bounds, excludes Big O, auto-add.
  {
    itemType: "tire",
    partTypeName: "Passenger",
    brandProductGroups: { mode: "allExceptOne", excludedBrand: "Big O" },
    pricingConfig: { mode: "percentage", rate: 1.5, min: 1, max: 40 },
    replacementPeriodMonths: 36,
    proratedPeriodMonths: 12,
    taxable: false,
    autoAddEligible: true,
  },
  // 1 — Premium single brand, light-truck/SUV all-season.
  {
    itemType: "tire",
    partTypeName: "Light Truck / SUV",
    brandProductGroups: singleBrands("Michelin"),
    pricingConfig: { mode: "percentage", rate: 2.5, min: 5, max: 60 },
    replacementPeriodMonths: 60,
    proratedPeriodMonths: 36,
  },
  // 2 — Fixed fee, single brand performance.
  {
    itemType: "tire",
    partTypeName: "Performance",
    brandProductGroups: singleBrands("Goodyear"),
    pricingConfig: { mode: "fixed", amount: 49.99 },
    replacementPeriodMonths: 36,
  },
  // 3 — Multi-brand UHP (renders +N more overflow).
  {
    itemType: "tire",
    partTypeName: "Ultra High Performance",
    brandProductGroups: singleBrands(
      "Bridgestone",
      "Continental",
      "Pirelli",
      "Hankook",
      "Yokohama"
    ),
    pricingConfig: { mode: "percentage", rate: 3 },
    replacementPeriodMonths: 24,
    proratedPeriodMonths: 24,
  },
  // 4 — Cheap fixed all-brands trailer warranty.
  {
    itemType: "tire",
    partTypeName: "Trailer (ST)",
    brandProductGroups: { mode: "allBrands" },
    pricingConfig: { mode: "fixed", amount: 19.99 },
    replacementPeriodMonths: 12,
  },
  // 5 — Inactive all-terrain warranty (gives the Inactive chip something to show).
  {
    itemType: "tire",
    partTypeName: "All-Terrain (A/T)",
    brandProductGroups: singleBrands("BFGoodrich"),
    pricingConfig: { mode: "percentage", rate: 2, max: 30 },
    replacementPeriodMonths: 24,
    isActive: false,
  },
  // 6 — Lifetime brake-pad plan (non-taxable).
  {
    itemType: "part",
    partTypeName: "Brake Pad Set",
    brandProductGroups: singleBrands("Brembo", "Akebono"),
    pricingConfig: { mode: "percentage", rate: 5 },
    replacementPeriodMonths: WARRANTY_LIFETIME_MONTHS,
    taxable: false,
  },
  // 7 — Generic engine oil filter, all-brands fixed.
  {
    itemType: "part",
    partTypeName: "Engine Oil Filter",
    brandProductGroups: { mode: "allBrands" },
    pricingConfig: { mode: "fixed", amount: 9.99 },
    replacementPeriodMonths: 12,
  },
  // 8 — Two-brand spark plugs with bounds + prorated.
  {
    itemType: "part",
    partTypeName: "Spark Plug",
    brandProductGroups: singleBrands("Bosch", "Denso"),
    pricingConfig: { mode: "percentage", rate: 4, min: 2, max: 25 },
    replacementPeriodMonths: 24,
    proratedPeriodMonths: 12,
  },
  // 9 — Vehicle battery (single brand, fixed).
  {
    itemType: "part",
    partTypeName: "Vehicle Battery",
    brandProductGroups: singleBrands("ACDelco"),
    pricingConfig: { mode: "fixed", amount: 29.99 },
    replacementPeriodMonths: 36,
  },
  // 10 — Exhaust muffler, min-only bounds.
  {
    itemType: "part",
    partTypeName: "Exhaust Muffler",
    brandProductGroups: singleBrands("Motorcraft"),
    pricingConfig: { mode: "percentage", rate: 1, min: 1 },
    replacementPeriodMonths: 24,
  },
  // 11 — Triple-brand strut assembly (no overflow yet).
  {
    itemType: "part",
    partTypeName: "Strut Assembly",
    brandProductGroups: singleBrands("Bilstein", "Monroe", "NAPA"),
    pricingConfig: { mode: "fixed", amount: 39.99 },
    replacementPeriodMonths: 24,
    proratedPeriodMonths: 12,
  },
  // 12 — Touring tire pair, max-only.
  {
    itemType: "tire",
    partTypeName: "Touring",
    brandProductGroups: singleBrands("Cooper", "Mastercraft"),
    pricingConfig: { mode: "percentage", rate: 1.5, max: 35 },
    replacementPeriodMonths: 24,
  },
  // 13 — Inactive cheap wiper blade.
  {
    itemType: "part",
    partTypeName: "Wiper Blade",
    brandProductGroups: singleBrands("Bosch"),
    pricingConfig: { mode: "fixed", amount: 14.99 },
    replacementPeriodMonths: 12,
    isActive: false,
  },
  // 14 — Premium TPP on passenger, auto-add, non-taxable.
  {
    itemType: "tire",
    partTypeName: "Passenger",
    brandProductGroups: { mode: "allExceptOne", excludedBrand: "Big O" },
    pricingConfig: { mode: "percentage", rate: 2.5, min: 2, max: 50 },
    replacementPeriodMonths: 60,
    proratedPeriodMonths: 24,
    taxable: false,
    autoAddEligible: true,
  },
  // 15 — Highest fixed fee, high-performance.
  {
    itemType: "tire",
    partTypeName: "High Performance",
    brandProductGroups: singleBrands("Continental"),
    pricingConfig: { mode: "fixed", amount: 79.99 },
    replacementPeriodMonths: 36,
    proratedPeriodMonths: 12,
  },
  // 16 — Long replacement on brake rotors, no prorated.
  {
    itemType: "part",
    partTypeName: "Brake Rotor",
    brandProductGroups: singleBrands("NAPA"),
    pricingConfig: { mode: "percentage", rate: 1 },
    replacementPeriodMonths: 60,
  },
  // 17 — Light-truck TPP variant on H/T.
  {
    itemType: "tire",
    partTypeName: "Highway Terrain (H/T)",
    brandProductGroups: { mode: "allExceptOne", excludedBrand: "Big O" },
    pricingConfig: { mode: "percentage", rate: 1.25, min: 1 },
    replacementPeriodMonths: 36,
    proratedPeriodMonths: 12,
    autoAddEligible: true,
  },
  // 18 — 4-brand overflow on all-season.
  {
    itemType: "tire",
    partTypeName: "All-Season",
    brandProductGroups: singleBrands("Michelin", "Goodyear", "Continental", "Pirelli"),
    pricingConfig: { mode: "percentage", rate: 2, min: 2, max: 45 },
    replacementPeriodMonths: 36,
  },
  // 19 — Cheap single-brand fixed winter tire.
  {
    itemType: "tire",
    partTypeName: "Winter / Snow",
    brandProductGroups: singleBrands("Hankook"),
    pricingConfig: { mode: "fixed", amount: 24.99 },
    replacementPeriodMonths: 24,
  },
  // 20 — Run-flat performance, fixed fee.
  {
    itemType: "tire",
    partTypeName: "Run-Flat",
    brandProductGroups: singleBrands("Bridgestone", "Pirelli"),
    pricingConfig: { mode: "fixed", amount: 59.99 },
    replacementPeriodMonths: 36,
    proratedPeriodMonths: 12,
  },
  // 21 — Alternator electrical part, percentage.
  {
    itemType: "part",
    partTypeName: "Alternator",
    brandProductGroups: singleBrands("Bosch", "Denso"),
    pricingConfig: { mode: "percentage", rate: 3, min: 5, max: 50 },
    replacementPeriodMonths: 36,
    proratedPeriodMonths: 0,
  },
  // 22 — A/C compressor HVAC part, fixed.
  {
    itemType: "part",
    partTypeName: "A/C Compressor",
    brandProductGroups: singleBrands("Denso"),
    pricingConfig: { mode: "fixed", amount: 69.99 },
    replacementPeriodMonths: 24,
    taxable: true,
  },
];

/** Stable, fast string hash (djb2 variant). */
function hashString(input: string): number {
  let hash = 5381;
  for (let i = 0; i < input.length; i++) {
    hash = ((hash << 5) + hash + input.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function pickProfile(row: CatalogWarrantyRow, fallbackIndex: number): SeedProfile {
  const key = row._id || `idx-${fallbackIndex}`;
  const idx = hashString(key) % SEED_PROFILES.length;
  // Safe by construction: idx is always in [0, SEED_PROFILES.length).
  return SEED_PROFILES[idx]!;
}

/**
 * Returns a row with any missing rich-shape fields filled in from a
 * deterministic seed profile. Real values from the BFF are always preserved.
 */
export function seedWarrantyRow(
  row: CatalogWarrantyRow,
  index: number
): CatalogWarrantyRow {
  const profile = pickProfile(row, index);

  // Effective values *after* legacy resolution — we only seed when the row
  // is genuinely sparse, so legacy `warrantyType: "Tire"` rows still pass
  // their type through.
  const effectiveItemType = resolveWarrantyItemType(row) ?? profile.itemType;
  const effectiveIsActive =
    typeof row.isActive === "boolean" || typeof row.isInActive === "boolean"
      ? resolveWarrantyIsActive(row)
      : (profile.isActive ?? true);

  // Build the partType, preferring the row's existing values. When seeding,
  // also stamp the canonical option id so the warranty edit modal opens with
  // the dropdown preselected to the matching category.
  const seededOption = findPartTireOptionByName(profile.partTypeName);
  const partType: CatalogWarrantyPartType = row.partType?.name?.trim()
    ? {
        ...row.partType,
        id:
          row.partType.id ??
          (row.partType.name
            ? findPartTireOptionByName(row.partType.name)?.id
            : undefined),
      }
    : {
        name: profile.partTypeName,
        ...(seededOption ? { id: seededOption.id } : {}),
      };

  return {
    ...row,
    itemType: row.itemType ?? effectiveItemType,
    partType,
    pricingConfig: row.pricingConfig ?? profile.pricingConfig,
    brandProductGroups: row.brandProductGroups ?? profile.brandProductGroups,
    replacementPeriodMonths:
      typeof row.replacementPeriodMonths === "number"
        ? row.replacementPeriodMonths
        : profile.replacementPeriodMonths,
    proratedPeriodMonths:
      typeof row.proratedPeriodMonths === "number"
        ? row.proratedPeriodMonths
        : profile.proratedPeriodMonths ?? 0,
    taxable: typeof row.taxable === "boolean" ? row.taxable : profile.taxable ?? true,
    isActive: effectiveIsActive,
    autoAddEligible:
      typeof row.autoAddEligible === "boolean"
        ? row.autoAddEligible
        : profile.autoAddEligible ?? false,
  };
}

export function withWarrantyDemoSeed(
  rows: ReadonlyArray<CatalogWarrantyRow>
): CatalogWarrantyRow[] {
  return rows.map((row, index) => seedWarrantyRow(row, index));
}
