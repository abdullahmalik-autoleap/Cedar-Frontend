"use client";

import { TwoLineCell } from "@/shared/components/ui/two-line-cell";

import type { CatalogWarrantyRow } from "@/features/catalog/lib/catalog-api-types";

import {
  formatWarrantyBrandScope,
  formatWarrantyCoveragePrimary,
} from "@/features/catalog/lib/warranty-row-formatters";

export interface WarrantyCoverageCellProps {
  row: CatalogWarrantyRow;
}

/**
 * Two-line cell:
 *   Primary  : Part/Tire type label (e.g. "Passenger tire").
 *   Secondary: Brand-scope summary derived from `brandProductGroups`.
 */
export function WarrantyCoverageCell({ row }: WarrantyCoverageCellProps) {
  const primary = formatWarrantyCoveragePrimary(row);
  const secondary = formatWarrantyBrandScope(row.brandProductGroups);

  return (
    <TwoLineCell
      primary={<span className="font-medium">{primary}</span>}
      secondary={secondary}
      secondaryTitle={secondary}
    />
  );
}
