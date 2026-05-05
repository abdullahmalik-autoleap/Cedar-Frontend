"use client";

import { Copy, Pencil, PowerOff, Power, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { KebabMenu, type KebabMenuItem } from "@/shared/components/ui/kebab-menu";

import type { CatalogWarrantyRow } from "@/features/catalog/lib/catalog-api-types";

import { resolveWarrantyIsActive } from "@/features/catalog/lib/warranty-row-formatters";

export interface WarrantyActionsCellProps {
  row: CatalogWarrantyRow;
  onEdit: (row: CatalogWarrantyRow) => void;
  onDuplicate: (row: CatalogWarrantyRow) => void;
  onToggleActive: (row: CatalogWarrantyRow, nextActive: boolean) => void;
  onDelete: (row: CatalogWarrantyRow) => void;
}

/**
 * Right-aligned, fixed-width kebab menu with the standard catalog row
 * actions. The Activate/Deactivate label flips to mirror the row's status.
 */
export function WarrantyActionsCell({
  row,
  onEdit,
  onDuplicate,
  onToggleActive,
  onDelete,
}: WarrantyActionsCellProps) {
  const t = useTranslations("catalog");
  const isActive = resolveWarrantyIsActive(row);

  const items: KebabMenuItem[] = [
    {
      id: "edit",
      label: t("warrantyActionEdit"),
      icon: <Pencil className="h-3.5 w-3.5" />,
      onSelect: () => onEdit(row),
    },
    {
      id: "duplicate",
      label: t("warrantyActionDuplicate"),
      icon: <Copy className="h-3.5 w-3.5" />,
      onSelect: () => onDuplicate(row),
    },
    {
      id: "toggle-active",
      label: isActive ? t("warrantyActionDeactivate") : t("warrantyActionActivate"),
      icon: isActive ? <PowerOff className="h-3.5 w-3.5" /> : <Power className="h-3.5 w-3.5" />,
      onSelect: () => onToggleActive(row, !isActive),
    },
    {
      id: "delete",
      label: t("warrantyActionDelete"),
      icon: <Trash2 className="h-3.5 w-3.5" />,
      destructive: true,
      separatorAbove: true,
      onSelect: () => onDelete(row),
    },
  ];

  return (
    <KebabMenu
      items={items}
      ariaLabel={t("warrantyActionsAria", { name: row.title?.trim() ?? "" })}
      emphasizeOnHover
    />
  );
}
