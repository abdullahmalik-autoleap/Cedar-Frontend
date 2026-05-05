"use client"; // Client: controlled inputs

import { useEffect, useRef } from "react";
import { Search, X, SlidersHorizontal } from "lucide-react";
import { useTranslations } from "next-intl";

import type { DviPerformanceMechanic } from "../../types/api-report-types";
import { FilterChipGroup } from "@/shared/components/ui/filter-chip-group";

// Rate band options — each maps to a rateMin/rateMax pair sent to the server.
const RATE_BANDS = [
  { id: "good",  label: "Good (< 30%)",  min: undefined, max: 30,        color: "#0E7169" },
  { id: "watch", label: "Watch (30–60%)", min: 30,        max: 60,        color: "#D97706" },
  { id: "high",  label: "High (≥ 60%)",  min: 60,        max: undefined, color: "#B91C1C" },
] as const;

type RateBandId = (typeof RATE_BANDS)[number]["id"];

interface DviPerformanceFiltersProps {
  mechanics: DviPerformanceMechanic[];
  search: string;
  selectedMechanicIds: string[];
  includeUnassigned: boolean;
  requiredOnly: boolean;
  mediaRequiredOnly: boolean;
  activeBandId: RateBandId | null;
  activeFilterCount: number;
  /** Number of inspections that could not be attributed to a named mechanic.
   *  When > 0, the "Hide unassigned" toggle is shown even if mechanics[] has no
   *  __unassigned__ entry (defensive per v2 integration guide). */
  unassignedCount: number;
  onSearch: (value: string) => void;
  onToggleMechanic: (id: string) => void;
  onToggleUnassigned: () => void;
  onToggleRequiredOnly: () => void;
  onToggleMediaRequiredOnly: () => void;
  onSetRateBand: (min: number | undefined, max: number | undefined, id: RateBandId | null) => void;
  onClearAll: () => void;
}

export function getActiveBandId(
  min: number | undefined,
  max: number | undefined
): RateBandId | null {
  for (const band of RATE_BANDS) {
    if (band.min === min && band.max === max) return band.id;
  }
  return null;
}

export const DviPerformanceFilters = ({
  mechanics,
  search,
  selectedMechanicIds,
  includeUnassigned,
  requiredOnly,
  mediaRequiredOnly,
  activeBandId,
  activeFilterCount,
  unassignedCount,
  onSearch,
  onToggleMechanic,
  onToggleUnassigned,
  onToggleRequiredOnly,
  onToggleMediaRequiredOnly,
  onSetRateBand,
  onClearAll,
}: DviPerformanceFiltersProps) => {
  const t = useTranslations("reports.dviPerformance");

  // Debounced search — 300ms
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleSearchChange = (value: string) => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => onSearch(value), 300);
  };
  useEffect(() => () => { if (searchTimerRef.current) clearTimeout(searchTimerRef.current); }, []);

  const mechanicChips = mechanics
    .filter((m) => m.mechanicId !== "__unassigned__")
    .map((m) => ({
      id: m.mechanicId,
      label: m.mechanicName,
      initials: m.mechanicName
        .split(" ")
        .map((p) => p[0] ?? "")
        .join("")
        .slice(0, 2)
        .toUpperCase(),
    }));

  const toggleBand = (band: (typeof RATE_BANDS)[number]) => {
    if (activeBandId === band.id) {
      onSetRateBand(undefined, undefined, null);
    } else {
      onSetRateBand(band.min, band.max, band.id);
    }
  };

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm dark:border-[#243044] dark:bg-[#111827]">
      {/* Row 1: search + active count + clear */}
      <div className="flex items-center gap-2">
        <SlidersHorizontal className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={1.5} />
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            strokeWidth={1.5}
          />
          <input
            type="text"
            placeholder={t("filterSearch")}
            defaultValue={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50 pl-7 pr-2 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600 dark:border-[#243044] dark:bg-[#1A2234] dark:text-slate-100 dark:placeholder-slate-500"
          />
        </div>
        {activeFilterCount > 0 ? (
          <button
            type="button"
            onClick={onClearAll}
            className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-[#1A2234] dark:hover:text-slate-200"
          >
            <X className="h-3 w-3" strokeWidth={1.5} />
            {t("filterClearAll")} ({activeFilterCount})
          </button>
        ) : null}
      </div>

      {/* Row 2: mechanic chips + unassigned toggle
          Show when named mechanics exist OR when unassigned inspections exist (defensive per v2 spec). */}
      {(mechanicChips.length > 0 || unassignedCount > 0) ? (
        <div className="flex flex-wrap items-center gap-1.5">
          {mechanicChips.length > 0 ? (
            <>
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {t("filterMechanics")}
              </span>
              <FilterChipGroup
                items={mechanicChips}
                selected={selectedMechanicIds}
                onToggle={onToggleMechanic}
              />
            </>
          ) : null}
          {unassignedCount > 0 ? (
            <button
              type="button"
              onClick={onToggleUnassigned}
              className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                !includeUnassigned
                  ? "bg-teal-100 text-teal-800 ring-1 ring-teal-400/50 dark:bg-teal-900/40 dark:text-teal-200 dark:ring-teal-500/40"
                  : "bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-[#111827] dark:text-slate-500 dark:hover:bg-[#1A2234]"
              }`}
            >
              {t("filterHideUnassigned")}
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Row 3: toggles + rate band */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Required / media toggles */}
        <button
          type="button"
          onClick={onToggleRequiredOnly}
          className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
            requiredOnly
              ? "bg-teal-100 text-teal-800 ring-1 ring-teal-400/50 dark:bg-teal-900/40 dark:text-teal-200"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#111827] dark:text-slate-400 dark:hover:bg-[#1A2234]"
          }`}
        >
          {t("filterRequiredOnly")}
        </button>
        <button
          type="button"
          onClick={onToggleMediaRequiredOnly}
          className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
            mediaRequiredOnly
              ? "bg-teal-100 text-teal-800 ring-1 ring-teal-400/50 dark:bg-teal-900/40 dark:text-teal-200"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#111827] dark:text-slate-400 dark:hover:bg-[#1A2234]"
          }`}
        >
          {t("filterMediaRequired")}
        </button>

        {/* Divider */}
        <span className="hidden h-4 w-px bg-slate-200 dark:bg-[#243044] sm:block" aria-hidden />

        {/* Rate band chips */}
        <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
          {t("filterRateBand")}
        </span>
        {RATE_BANDS.map((band) => (
          <button
            key={band.id}
            type="button"
            onClick={() => toggleBand(band)}
            className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
              activeBandId === band.id
                ? "bg-teal-100 text-teal-800 ring-1 ring-teal-400/50 dark:bg-teal-900/40 dark:text-teal-200"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#111827] dark:text-slate-400 dark:hover:bg-[#1A2234]"
            }`}
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: band.color }}
            />
            {band.label}
          </button>
        ))}
      </div>
    </div>
  );
};
