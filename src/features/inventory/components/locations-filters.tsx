"use client";

import { ChevronDown, Filter, Plus, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { cn } from "@/shared/lib/cn";

import type { LocationActiveFilter } from "@/features/inventory/hooks/use-inventory-locations";

// ── Types ────────────────────────────────────────────

interface LocationsFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  activeFilter: LocationActiveFilter;
  onActiveFilterChange: (value: LocationActiveFilter) => void;
  onAddLocation: () => void;
  disabled?: boolean;
}

// ── Helpers ───────────────────────────────────────────

function filterLabel(activeFilter: LocationActiveFilter, t: ReturnType<typeof useTranslations<"inventory">>): string {
  if (activeFilter === "active") return t("locFilterActive");
  if (activeFilter === "inactive") return t("locFilterInactive");
  return t("locFilterAll");
}

// ── Component ────────────────────────────────────────

export const LocationsFilters = ({
  search,
  onSearchChange,
  activeFilter,
  onActiveFilterChange,
  onAddLocation,
  disabled,
}: LocationsFiltersProps) => {
  const t = useTranslations("inventory");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const isFiltered = activeFilter !== "all";

  function handleCheck(option: "active" | "inactive") {
    onActiveFilterChange(activeFilter === option ? "all" : option);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Search */}
      <div className="relative min-w-[180px] flex-1">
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
          placeholder={t("locSearchPlaceholder")}
          className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 shadow-xs placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#243044] dark:bg-[#111827] dark:text-slate-100 dark:placeholder:text-slate-500"
        />
      </div>

      {/* Active / Inactive filter dropdown */}
      <div className="relative">
        <button
          type="button"
          disabled={disabled}
          onClick={() => setDropdownOpen((v) => !v)}
          className={cn(
            "inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50",
            "dark:border-[#243044] dark:bg-[#111827] dark:text-slate-300 dark:hover:bg-[#1A2234]",
            isFiltered && "border-teal-300 bg-teal-50 text-teal-800 dark:border-teal-700/50 dark:bg-teal-900/20 dark:text-teal-300"
          )}
          aria-haspopup="listbox"
          aria-expanded={dropdownOpen}
        >
          <Filter className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden />
          <span>{filterLabel(activeFilter, t)}</span>
          <ChevronDown
            className={cn("h-3.5 w-3.5 shrink-0 transition-transform", dropdownOpen && "rotate-180")}
            strokeWidth={1.5}
            aria-hidden
          />
        </button>

        {dropdownOpen && (
          <>
            <div
              className="fixed inset-0 z-10"
              aria-hidden
              onClick={() => setDropdownOpen(false)}
            />
            <div
              role="menu"
              className="absolute left-0 top-full z-20 mt-1 min-w-[160px] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-md dark:border-[#243044] dark:bg-[#111827]"
            >
              {(["active", "inactive"] as const).map((opt) => (
                <label
                  key={opt}
                  className="flex cursor-pointer items-center gap-2.5 px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-[#1A2234]"
                >
                  <input
                    type="checkbox"
                    checked={activeFilter === opt}
                    onChange={() => handleCheck(opt)}
                    className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700 dark:border-[#243044] dark:bg-[#2D3B52]"
                  />
                  {opt === "active" ? t("locFilterActive") : t("locFilterInactive")}
                </label>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Add Location button */}
      <button
        type="button"
        onClick={onAddLocation}
        disabled={disabled}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal-700 px-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-teal-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Plus className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden />
        {t("locAddButton")}
      </button>
    </div>
  );
};
