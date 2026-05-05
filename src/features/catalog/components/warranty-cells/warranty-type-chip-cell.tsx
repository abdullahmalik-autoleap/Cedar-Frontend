"use client";

import { Disc, Wrench } from "lucide-react";
import { useTranslations } from "next-intl";

import { Chip } from "@/shared/components/ui/chip";

import type { CatalogWarrantyRow } from "@/features/catalog/lib/catalog-api-types";

import { resolveWarrantyItemType } from "@/features/catalog/lib/warranty-row-formatters";

export interface WarrantyTypeChipCellProps {
  row: CatalogWarrantyRow;
}

/**
 * A single colored chip ("Part" = slate, "Tire" = teal) with a leading icon
 * relative to the data (tire wheel / wrench). Sized to fit the chip without
 * pushing its height. Renders an em-dash for unknown types.
 */
export function WarrantyTypeChipCell({ row }: WarrantyTypeChipCellProps) {
  const t = useTranslations("catalog");
  const itemType = resolveWarrantyItemType(row);

  if (itemType === "tire") {
    return (
      <Chip
        label={t("warrantyItemTypeTire")}
        variant="slate"
        size="sm"
        leadingIcon={<Disc className="h-3 w-3 shrink-0" strokeWidth={2.25} aria-hidden />}
      />
    );
  }
  if (itemType === "part") {
    return (
      <Chip
        label={t("warrantyItemTypePart")}
        variant="slate"
        size="sm"
        leadingIcon={<Wrench className="h-3 w-3 shrink-0" strokeWidth={2.25} aria-hidden />}
      />
    );
  }
  return <span className="text-slate-400">—</span>;
}
