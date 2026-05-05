"use client"; // Client: controlled search input and filter state

import { Search, ChevronDown } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/cn";

import type { SupplierTypeFilter, SupplierStatusFilter } from "@/features/catalog/hooks/use-catalog-suppliers";

// ── Types ────────────────────────────────────────────

interface SupplierToolbarProps {
  disabled: boolean;
  search: string;
  onSearchChange: (v: string) => void;
  typeFilter: SupplierTypeFilter;
  onTypeFilterChange: (v: SupplierTypeFilter) => void;
  statusFilter: SupplierStatusFilter;
  onStatusFilterChange: (v: SupplierStatusFilter) => void;
  onAddSubletSupplier: () => void;
  onAddInternalSupplier: () => void;
}

// ── Sub-component: generic dropdown filter ────────────

type MenuId = "type" | "status" | null;

interface FilterDropdownProps {
  id: MenuId;
  openMenu: MenuId;
  onToggle: (id: MenuId) => void;
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
  disabled: boolean;
}

const menuBtn =
  "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-teal-950 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-[#243044] dark:bg-[#111827] dark:text-teal-100 dark:hover:bg-[#1A2234]";

function FilterDropdown({ id, openMenu, onToggle, options, value, onChange, disabled }: FilterDropdownProps) {
  const selected = options.find((o) => o.value === value);
  const isOpen = openMenu === id;

  return (
    <div className="relative z-50">
      <button
        type="button"
        disabled={disabled}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={() => onToggle(isOpen ? null : id)}
        className={cn(menuBtn, isOpen && "bg-slate-100 dark:bg-slate-800/80")}
      >
        {selected?.label}
        <ChevronDown className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.5} />
      </button>

      {isOpen && (
        <div
          role="listbox"
          className="absolute left-0 top-full z-50 mt-1 min-w-[160px] overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl dark:border-[#243044] dark:bg-[#111827]"
        >
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              role="option"
              aria-selected={opt.value === value}
              onClick={() => { onChange(opt.value); onToggle(null); }}
              className={cn(
                "flex w-full px-3 py-2 text-left text-sm text-teal-950 hover:bg-slate-50 dark:text-teal-100 dark:hover:bg-[#1A2234]",
                opt.value === value && "bg-teal-50 font-medium dark:bg-teal-950/40"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Component ────────────────────────────────────────

export const SupplierToolbar = ({
  disabled,
  search,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  statusFilter,
  onStatusFilterChange,
  onAddSubletSupplier,
  onAddInternalSupplier,
}: SupplierToolbarProps) => {
  const t = useTranslations("catalog");
  const [openMenu, setOpenMenu] = useState<MenuId>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const closeMenus = useCallback(() => setOpenMenu(null), []);

  // Close on Escape
  useEffect(() => {
    if (!openMenu) return;
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") closeMenus(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [openMenu, closeMenus]);

  const typeOptions: { value: SupplierTypeFilter; label: string }[] = [
    { value: "all",      label: t("supplierFilterAllTypes") },
    { value: "internal", label: t("supplierFilterInternal") },
    { value: "online",   label: t("supplierFilterOnline") },
    { value: "sublet",   label: t("supplierFilterSublet") },
  ];

  const statusOptions: { value: SupplierStatusFilter; label: string }[] = [
    { value: "all",     label: t("supplierFilterAllSuppliers") },
    { value: "active",  label: t("supplierFilterActive") },
    { value: "archive", label: t("supplierFilterArchive") },
  ];

  return (
    <div
      ref={containerRef}
      className="relative border-b border-slate-100 px-4 py-3 dark:border-[#243044]"
    >
      {/* Backdrop to close menus */}
      {openMenu && (
        <button
          type="button"
          className="fixed inset-0 z-40 cursor-default"
          aria-hidden
          onClick={closeMenus}
        />
      )}

      <div className="relative z-50 flex flex-wrap items-center gap-2">
        {/* Search */}
        <div className="relative min-w-[180px] flex-1 max-w-[280px]">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            strokeWidth={1.5}
            aria-hidden
          />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            disabled={disabled}
            placeholder={t("supplierSearchPlaceholder")}
            aria-label={t("supplierSearchPlaceholder")}
            className="h-8 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30 disabled:opacity-50 dark:border-[#243044] dark:bg-[#111827] dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>

        {/* Supplier Type filter */}
        <FilterDropdown
          id="type"
          openMenu={openMenu}
          onToggle={setOpenMenu}
          options={typeOptions}
          value={typeFilter}
          onChange={(v) => onTypeFilterChange(v as SupplierTypeFilter)}
          disabled={disabled}
        />

        {/* Status filter */}
        <FilterDropdown
          id="status"
          openMenu={openMenu}
          onToggle={setOpenMenu}
          options={statusOptions}
          value={statusFilter}
          onChange={(v) => onStatusFilterChange(v as SupplierStatusFilter)}
          disabled={disabled}
        />

        <div className="ml-auto flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={onAddSubletSupplier}
          >
            {t("supplierAddSublet")}
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={disabled}
            onClick={onAddInternalSupplier}
          >
            {t("supplierAddInternal")}
          </Button>
        </div>
      </div>
    </div>
  );
};
