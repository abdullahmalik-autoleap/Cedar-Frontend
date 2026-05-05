"use client";

import { useTranslations } from "next-intl";

import { Chip } from "@/shared/components/ui/chip";

import type { CatalogWarrantyRow } from "@/features/catalog/lib/catalog-api-types";

import { resolveWarrantyIsActive } from "@/features/catalog/lib/warranty-row-formatters";

export interface WarrantyStatusCellProps {
  row: CatalogWarrantyRow;
}

export function WarrantyStatusCell({ row }: WarrantyStatusCellProps) {
  const t = useTranslations("catalog");
  const isActive = resolveWarrantyIsActive(row);
  return (
    <Chip
      label={isActive ? t("warrantyStatusActive") : t("warrantyStatusInactive")}
      variant={isActive ? "green" : "muted"}
      size="sm"
    />
  );
}
