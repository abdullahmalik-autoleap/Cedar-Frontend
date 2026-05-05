"use client";

import { LayoutGrid, Rows3 } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/shared/components/ui/button";
import {
  FilterChipDropdown,
  type FilterChipDropdownOption,
} from "@/shared/components/ui/filter-chip-dropdown";
import {
  SegmentedIconToggle,
  type SegmentedIconToggleOption,
} from "@/shared/components/ui/segmented-icon-toggle";

import type {
  WarrantiesStatusFilter,
  WarrantiesTypeFilter,
} from "./warranties-toolbar";

export type WarrantiesView = "list" | "grid";

export interface WarrantiesFiltersBarProps {
  disabled?: boolean;

  typeFilter: WarrantiesTypeFilter;
  onTypeFilterChange: (next: WarrantiesTypeFilter) => void;

  statusFilter: WarrantiesStatusFilter;
  onStatusFilterChange: (next: WarrantiesStatusFilter) => void;

  /** Result caption — only renders when filters are active. */
  filteredCount: number | null;
  totalCount: number | null;
  onClearFilters: () => void;
  hasActiveFilters: boolean;

  view: WarrantiesView;
  onViewChange: (next: WarrantiesView) => void;
}

/**
 * Second toolbar row sitting just above the table header / grid:
 *   [Type · All] [Status · All] ………………… [List | Grid]
 * Plus an optional "Showing X of Y · Clear filters" caption when any filter
 * is active.
 */
export function WarrantiesFiltersBar({
  disabled,
  typeFilter,
  onTypeFilterChange,
  statusFilter,
  onStatusFilterChange,
  filteredCount,
  totalCount,
  onClearFilters,
  hasActiveFilters,
  view,
  onViewChange,
}: WarrantiesFiltersBarProps) {
  const t = useTranslations("catalog");

  const typeOptions: ReadonlyArray<FilterChipDropdownOption<WarrantiesTypeFilter>> = [
    { value: "all", label: t("warrantyTypeFilterAll"), isDefault: true },
    { value: "part", label: t("warrantyItemTypePart") },
    { value: "tire", label: t("warrantyItemTypeTire") },
  ];

  const statusOptions: ReadonlyArray<FilterChipDropdownOption<WarrantiesStatusFilter>> = [
    { value: "all", label: t("warrantyFilterAll"), isDefault: true },
    { value: "active", label: t("warrantyFilterActive") },
    { value: "inactive", label: t("warrantyFilterInactive") },
  ];

  const viewOptions: ReadonlyArray<SegmentedIconToggleOption<WarrantiesView>> = [
    {
      value: "list",
      ariaLabel: t("warrantyViewListAria"),
      icon: <Rows3 className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />,
    },
    {
      value: "grid",
      ariaLabel: t("warrantyViewGridAria"),
      icon: <LayoutGrid className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />,
    },
  ];

  return (
    <div className="border-b border-slate-100 bg-white dark:border-navy-700 dark:bg-navy-900">
      <div className="flex items-center gap-2 px-4 pb-2 pt-2">
        <div className="flex flex-wrap items-center gap-2">
          <FilterChipDropdown
            label={t("warrantyTypeFilterLabel")}
            value={typeFilter}
            onChange={onTypeFilterChange}
            options={typeOptions}
            clearAriaLabel={t("warrantyTypeFilterClear")}
            disabled={disabled}
          />
          <FilterChipDropdown
            label={t("warrantyStatusFilterLabel")}
            value={statusFilter}
            onChange={onStatusFilterChange}
            options={statusOptions}
            clearAriaLabel={t("warrantyStatusFilterClear")}
            disabled={disabled}
          />
        </div>

        <div className="ml-auto shrink-0">
          <SegmentedIconToggle
            value={view}
            onChange={onViewChange}
            options={viewOptions}
            ariaLabel={t("warrantyViewToggleAria")}
            disabled={disabled}
          />
        </div>
      </div>

      {hasActiveFilters && filteredCount != null && totalCount != null ? (
        <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-4 py-1.5 text-xs text-slate-500 dark:border-navy-700 dark:text-slate-400">
          <span>
            {t("warrantyResultCaption", { shown: filteredCount, total: totalCount })}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={onClearFilters}
            className="text-teal-700 hover:text-teal-800 dark:text-teal-300 dark:hover:text-teal-200"
          >
            {t("warrantyClearFilters")}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
