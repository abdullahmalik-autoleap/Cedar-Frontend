"use client";

import { TwoLineCell } from "@/shared/components/ui/two-line-cell";

import type { CatalogWarrantyRow } from "@/features/catalog/lib/catalog-api-types";

import { formatWarrantyTermsParts } from "@/features/catalog/lib/warranty-row-formatters";

export interface WarrantyTermsCellProps {
  row: CatalogWarrantyRow;
}

/**
 * Two-line cell:
 *   Primary  : "{n} mo replacement" (or "Lifetime replacement").
 *   Secondary: "{n} mo prorated" — only when prorated > 0.
 *
 * Mirrors the visual treatment of the Coverage column: medium-weight primary
 * line, muted secondary line. No mono font here so it reads like a label,
 * matching coverage rather than the numeric Pricing column.
 */
export function WarrantyTermsCell({ row }: WarrantyTermsCellProps) {
  const { replacement, prorated } = formatWarrantyTermsParts(
    row.replacementPeriodMonths,
    row.proratedPeriodMonths
  );

  if (!replacement) return <span className="text-slate-400">—</span>;

  return (
    <TwoLineCell
      primary={<span className="font-medium">{replacement}</span>}
      secondary={prorated ?? undefined}
      secondaryTitle={prorated ?? undefined}
    />
  );
}
