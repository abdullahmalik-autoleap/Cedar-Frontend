"use client";

import { useTranslations } from "next-intl";

import { Chip } from "@/shared/components/ui/chip";

import type { CatalogWarrantyRow } from "@/features/catalog/lib/catalog-api-types";

export interface WarrantyNameCellProps {
  row: CatalogWarrantyRow;
  /** When provided, renders the name as a button that opens edit. */
  onClick?: () => void;
}

/**
 * Bold plan name with an optional muted-teal "Auto-add" pill on the right
 * for warranties that auto-attach when their eligibility rules match a tire
 * line on an estimate / RO.
 */
export function WarrantyNameCell({ row, onClick }: WarrantyNameCellProps) {
  const t = useTranslations("catalog");
  const name = row.title?.trim();
  const interactive = Boolean(onClick);

  return (
    <div className="flex min-w-0 items-center gap-2">
      {interactive ? (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onClick?.();
          }}
          className="truncate text-left text-sm font-semibold text-slate-900 hover:text-teal-700 dark:text-slate-100 dark:hover:text-teal-300"
        >
          {name || "—"}
        </button>
      ) : (
        <span className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
          {name || "—"}
        </span>
      )}
      {row.autoAddEligible ? (
        <Chip
          label={t("warrantyAutoAddPill")}
          variant="teal"
          size="xs"
          title={t("warrantyAutoAddTooltip")}
        />
      ) : null}
    </div>
  );
}
