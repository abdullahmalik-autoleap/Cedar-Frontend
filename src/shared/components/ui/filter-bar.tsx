"use client";

import { SlidersHorizontal, X } from "lucide-react";

import type { UrlFilterPill } from "@/shared/hooks/use-url-filters";

interface FilterBarProps {
  className?: string;
  filtersLabel: string;
  clearAllLabel: string;
  removeLabel: string;
  activeCount: number;
  pills: UrlFilterPill[];
  onRemovePill: (key: string) => void;
  onClearAll: () => void;
  onTogglePanel?: () => void;
  searchValue?: string;
  searchPlaceholder?: string;
  searchAriaLabel?: string;
  onSearchChange?: (value: string) => void;
}

export const FilterBar = ({
  className,
  filtersLabel,
  clearAllLabel,
  removeLabel,
  activeCount,
  pills,
  onRemovePill,
  onClearAll,
  onTogglePanel,
  searchValue,
  searchPlaceholder,
  searchAriaLabel,
  onSearchChange,
}: FilterBarProps) => {
  return (
    <div className={`flex flex-col gap-2 ${className ?? ""}`}>
      <div className="flex flex-wrap items-center gap-2">
        {onTogglePanel ? (
          <button
            type="button"
            onClick={onTogglePanel}
            className={`relative flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              activeCount > 0
                ? "border-teal-300 bg-teal-50 text-teal-700 dark:border-teal-600 dark:bg-teal-900/30 dark:text-teal-300"
                : "border-gray-200 bg-white text-gray-600 hover:bg-slate-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-gray-800"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.5} />
            {filtersLabel}
            {activeCount > 0 ? (
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-teal-600 text-[10px] font-bold text-white dark:bg-teal-500">
                {activeCount}
              </span>
            ) : null}
          </button>
        ) : null}

        {onSearchChange ? (
          <input
            type="search"
            value={searchValue ?? ""}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchAriaLabel}
            className="w-full min-w-[220px] max-w-sm rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:placeholder-gray-500 dark:focus:border-teal-400 dark:focus:ring-teal-400"
          />
        ) : null}

        {activeCount > 0 ? (
          <button
            type="button"
            onClick={onClearAll}
            className="ml-auto text-xs font-medium text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            {clearAllLabel}
          </button>
        ) : null}
      </div>

      {pills.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {pills.map((pill) => (
            <span
              key={pill.key}
              className="flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-700 dark:bg-teal-900/30 dark:text-teal-300"
            >
              {pill.label}: {pill.value}
              <button
                type="button"
                onClick={() => onRemovePill(pill.key)}
                className="rounded-full p-0.5 transition-colors hover:bg-teal-200/60 dark:hover:bg-teal-700/40"
                aria-label={removeLabel}
              >
                <X className="h-3 w-3" strokeWidth={2} />
              </button>
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
};
