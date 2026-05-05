"use client";

import type { CatalogWarrantyRow } from "@/features/catalog/lib/catalog-api-types";

import {
  formatWarrantyPricing,
  resolveWarrantyItemType,
} from "@/features/catalog/lib/warranty-row-formatters";

export interface WarrantyPricingCellProps {
  row: CatalogWarrantyRow;
}

/**
 * Two-line pricing display, mirroring the coverage column's pattern:
 *   Primary  : "1.5% of retail" or "$49.99 / part"   (Menlo / tabular)
 *   Secondary: "(min $1.00, max $40.00)"             (muted, smaller)
 *
 * Taxability is surfaced in its own column now, so this cell intentionally
 * does not render a "Non-taxable" tag.
 */
export function WarrantyPricingCell({ row }: WarrantyPricingCellProps) {
  const itemType = resolveWarrantyItemType(row);
  const display = formatWarrantyPricing(row.pricingConfig, {
    unit: itemType === "part" ? "part" : "tire",
  });

  if (!display) return <span className="text-slate-400">—</span>;

  return (
    <div className="flex min-w-0 flex-col">
      <span className="truncate font-mono text-sm text-slate-800 tabular-nums dark:text-slate-200">
        {display.primary}
      </span>
      {display.bounds ? (
        <span
          title={display.bounds}
          className="truncate font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400"
        >
          {display.bounds}
        </span>
      ) : null}
    </div>
  );
}
