"use client";

import { useTranslations } from "next-intl";

import type { CatalogWarrantyRow } from "@/features/catalog/lib/catalog-api-types";

export interface WarrantyTaxableCellProps {
  row: CatalogWarrantyRow;
}

/**
 * Plain "Yes" / "No" display for a warranty's `taxable` flag. Renders an
 * em-dash when the value isn't set on the row.
 */
export function WarrantyTaxableCell({ row }: WarrantyTaxableCellProps) {
  const t = useTranslations("catalog");
  if (typeof row.taxable !== "boolean") {
    return <span className="text-slate-400">—</span>;
  }
  return (
    <span className="text-sm text-slate-700 dark:text-slate-300">
      {row.taxable ? t("warrantyTaxableYes") : t("warrantyTaxableNo")}
    </span>
  );
}
