"use client";

import { Building2, ChevronDown, CircleArrowOutUpRight, Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useRef, useState } from "react";

import { cn } from "@/shared/lib/cn";

import {
  RETURN_STATUS_OPTIONS,
  type ReturnStatusValue,
  type ReturnTabType,
} from "@/features/inventory/hooks/use-inventory-returns";

// ── Local supplier type ──

interface SupplierRecord {
  _id: string;
  name?: string;
  supplierName?: string;
}

// ── Types ────────────────────────────────────────────

interface ReturnsFiltersProps {
  returnTab: ReturnTabType;
  onReturnTabChange: (tab: ReturnTabType) => void;
  search: string;
  onSearchChange: (value: string) => void;
  selectedSuppliers: Set<string>;
  onToggleSupplier: (name: string) => void;
  selectedStatuses: Set<ReturnStatusValue>;
  onToggleStatus: (status: ReturnStatusValue) => void;
  selectedCompanyId: string | null;
  selectedShopId: string | null;
  disabled?: boolean;
}

// ── Sub-component: SupplierDropdown ───────────────────

interface SupplierDropdownProps {
  selectedSuppliers: Set<string>;
  onToggle: (name: string) => void;
  selectedCompanyId: string | null;
  selectedShopId: string | null;
  disabled?: boolean;
}

const MOCK_SUPPLIERS: SupplierRecord[] = [];

function SupplierDropdown({ selectedSuppliers, onToggle, selectedCompanyId, selectedShopId, disabled }: SupplierDropdownProps) {
  const t = useTranslations("inventory");
  const [open, setOpen] = useState(false);
  const [innerSearch, setInnerSearch] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const hasFilter = selectedSuppliers.size > 0;

  const allSuppliers = MOCK_SUPPLIERS;

  const filtered = useMemo(() => {
    const q = innerSearch.trim().toLowerCase();
    if (!q) return allSuppliers;
    return allSuppliers.filter((s) =>
      (s.name ?? s.supplierName ?? "").toLowerCase().includes(q)
    );
  }, [allSuppliers, innerSearch]);

  const label =
    selectedSuppliers.size === 1
      ? [...selectedSuppliers][0]!
      : selectedSuppliers.size > 1
        ? t("retSupplierCount", { count: selectedSuppliers.size })
        : t("retSupplierPlaceholder");

  function handleOpen() {
    setOpen((v) => !v);
    setTimeout(() => searchRef.current?.focus(), 50);
  }

  function handleClearAll(e: React.MouseEvent) {
    e.stopPropagation();
    [...selectedSuppliers].forEach((s) => onToggle(s));
  }

  return (
    <div className="relative inline-flex items-center gap-1">
      <button
        type="button"
        disabled={disabled}
        onClick={handleOpen}
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50",
          "dark:border-[#243044] dark:bg-[#111827] dark:text-slate-300 dark:hover:bg-[#1A2234]",
          hasFilter && "border-teal-300 bg-teal-50 text-teal-800 dark:border-teal-700/50 dark:bg-teal-900/20 dark:text-teal-300"
        )}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <Building2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden />
        <span className="max-w-[140px] truncate">{label}</span>
        <ChevronDown
          className={cn("h-3.5 w-3.5 shrink-0 transition-transform", open && "rotate-180")}
          strokeWidth={1.5}
          aria-hidden
        />
      </button>

      {hasFilter && (
        <button
          type="button"
          aria-label={t("retSupplierClearAll")}
          onClick={handleClearAll}
          className="inline-flex h-5 w-5 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-[#1A2234] dark:hover:text-slate-300"
        >
          <X className="h-3 w-3" strokeWidth={1.5} aria-hidden />
        </button>
      )}

      {open && (
        <>
          <div
            className="fixed inset-0 z-10"
            aria-hidden
            onClick={() => { setOpen(false); setInnerSearch(""); }}
          />
          <div
            role="listbox"
            aria-multiselectable="true"
            className="absolute left-0 top-full z-20 mt-1 w-60 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-md dark:border-[#243044] dark:bg-[#111827]"
          >
            {/* Inner search */}
            <div className="border-b border-slate-100 p-2 dark:border-[#243044]">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                  strokeWidth={1.5}
                  aria-hidden
                />
                <input
                  ref={searchRef}
                  type="text"
                  aria-label={t("retSupplierSearchPlaceholder")}
                  value={innerSearch}
                  onChange={(e) => setInnerSearch(e.target.value)}
                  placeholder={t("retSupplierSearchPlaceholder")}
                  className="h-7 w-full rounded-md border border-slate-200 bg-slate-50 pl-7 pr-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none dark:border-[#243044] dark:bg-[#2D3B52] dark:text-slate-100"
                />
              </div>
            </div>
            {/* Options */}
            <div className="max-h-56 overflow-y-auto">
              {filtered.length === 0 ? (
                <p className="px-3 py-3 text-xs text-slate-400 dark:text-slate-500">
                  {t("retSupplierNotFound")}
                </p>
              ) : (
                filtered.map((s) => {
                  const name = s.name ?? s.supplierName ?? "";
                  return (
                    <label
                      key={s._id}
                      className="flex cursor-pointer items-center gap-2.5 px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-[#1A2234]"
                    >
                      <input
                        type="checkbox"
                        checked={selectedSuppliers.has(name)}
                        onChange={() => onToggle(name)}
                        className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700 dark:border-[#243044] dark:bg-[#2D3B52]"
                      />
                      <span className="truncate">{name}</span>
                    </label>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ── Sub-component: StatusDropdown ─────────────────────

interface StatusDropdownProps {
  selectedStatuses: Set<ReturnStatusValue>;
  onToggle: (status: ReturnStatusValue) => void;
  disabled?: boolean;
}

const STATUS_LABEL_KEYS: Record<ReturnStatusValue, string> = {
  shipped: "retStatusShipped",
  delivered: "retStatusDelivered",
  refunded: "retStatusRefunded",
  markedForReturn: "retStatusMarkedForReturn",
};

function StatusDropdown({ selectedStatuses, onToggle, disabled }: StatusDropdownProps) {
  const t = useTranslations("inventory");
  const [open, setOpen] = useState(false);
  const hasFilter = selectedStatuses.size > 0;

  const label =
    selectedStatuses.size === 1
      ? t(STATUS_LABEL_KEYS[[...selectedStatuses][0]!] as Parameters<typeof t>[0])
      : hasFilter
        ? t("retStatusCount", { count: selectedStatuses.size })
        : t("retStatusLabel");

  return (
    <div className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50",
          "dark:border-[#243044] dark:bg-[#111827] dark:text-slate-300 dark:hover:bg-[#1A2234]",
          hasFilter && "border-teal-300 bg-teal-50 text-teal-800 dark:border-teal-700/50 dark:bg-teal-900/20 dark:text-teal-300"
        )}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <CircleArrowOutUpRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden />
        <span>{label}</span>
        <ChevronDown
          className={cn("h-3.5 w-3.5 shrink-0 transition-transform", open && "rotate-180")}
          strokeWidth={1.5}
          aria-hidden
        />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" aria-hidden onClick={() => setOpen(false)} />
          <div
            role="menu"
            className="absolute right-0 top-full z-20 mt-1 min-w-[192px] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-md dark:border-[#243044] dark:bg-[#111827]"
          >
            {RETURN_STATUS_OPTIONS.map((status) => (
              <label
                key={status}
                className="flex cursor-pointer items-center gap-2.5 px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-[#1A2234]"
              >
                <input
                  type="checkbox"
                  checked={selectedStatuses.has(status)}
                  onChange={() => onToggle(status)}
                  className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700 dark:border-[#243044] dark:bg-[#2D3B52]"
                />
                {t(STATUS_LABEL_KEYS[status] as Parameters<typeof t>[0])}
              </label>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ── Component ────────────────────────────────────────

export const ReturnsFilters = ({
  returnTab,
  onReturnTabChange,
  search,
  onSearchChange,
  selectedSuppliers,
  onToggleSupplier,
  selectedStatuses,
  onToggleStatus,
  selectedCompanyId,
  selectedShopId,
  disabled,
}: ReturnsFiltersProps) => {
  const t = useTranslations("inventory");

  return (
    <div className="space-y-3">
      {/* Sub-tabs: Inventory Return | RO Return */}
      <div className="flex gap-1 rounded-full border border-slate-200 bg-white p-1 shadow-xs dark:border-[#243044] dark:bg-[#111827] w-fit">
        {(["inventory", "ro"] as ReturnTabType[]).map((tab) => (
          <button
            key={tab}
            type="button"
            disabled={disabled}
            onClick={() => onReturnTabChange(tab)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
              returnTab === tab
                ? "bg-teal-700 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-[#1A2234]"
            )}
          >
            {tab === "inventory" ? t("retTabInventory") : t("retTabRO")}
          </button>
        ))}
      </div>

      {/* Filter row */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Search */}
        <div className="relative min-w-[200px] flex-1">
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
            placeholder={t("retSearchPlaceholder")}
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 shadow-xs placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#243044] dark:bg-[#111827] dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>

        {/* Supplier multi-select */}
        <SupplierDropdown
          selectedSuppliers={selectedSuppliers}
          onToggle={onToggleSupplier}
          selectedCompanyId={selectedCompanyId}
          selectedShopId={selectedShopId}
          disabled={disabled}
        />

        {/* Return status multi-select */}
        <StatusDropdown
          selectedStatuses={selectedStatuses}
          onToggle={onToggleStatus}
          disabled={disabled}
        />
      </div>
    </div>
  );
};
