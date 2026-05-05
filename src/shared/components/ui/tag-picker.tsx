"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";

import { cn } from "@/shared/lib/cn";

export interface TagPickerOption {
  id: string;
  label: string;
  color?: string;
  scope?: string;
}

export interface TagPickerScope {
  id: string;
  label: string;
}

interface TagPickerProps {
  options: TagPickerOption[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  isLoading?: boolean;
  loadingLabel?: string;
  emptyLabel: string;
  searchPlaceholder: string;
  searchLabel: string;
  scopeFilters?: TagPickerScope[];
  className?: string;
}

export const TagPicker = ({
  options,
  selectedIds,
  onToggle,
  isLoading = false,
  loadingLabel,
  emptyLabel,
  searchPlaceholder,
  searchLabel,
  scopeFilters,
  className,
}: TagPickerProps) => {
  const [searchValue, setSearchValue] = useState("");
  const [scope, setScope] = useState(scopeFilters?.[0]?.id ?? "all");

  const filtered = useMemo(() => {
    const needle = searchValue.trim().toLowerCase();
    return options.filter((option) => {
      if (scope !== "all" && option.scope && option.scope !== scope) return false;
      if (!needle) return true;
      return option.label.toLowerCase().includes(needle);
    });
  }, [options, scope, searchValue]);

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 dark:border-[#243044] dark:bg-[#2D3B52]">
        <Search className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" strokeWidth={1.5} />
        <input
          type="search"
          value={searchValue}
          onChange={(event) => setSearchValue(event.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchLabel}
          className="min-w-0 flex-1 bg-transparent text-xs text-slate-900 outline-none placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500"
        />
      </div>

      {scopeFilters && scopeFilters.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {scopeFilters.map((item) => {
            const active = item.id === scope;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setScope(item.id)}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors",
                  active
                    ? "border-teal-700 bg-teal-700 text-white dark:border-teal-600 dark:bg-teal-600"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#243044] dark:bg-[#111827] dark:text-slate-200 dark:hover:bg-[#1A2234]"
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      ) : null}

      {isLoading ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">{loadingLabel ?? emptyLabel}</p>
      ) : filtered.length > 0 ? (
        <div className="flex max-h-52 flex-wrap gap-2 overflow-y-auto pr-1">
          {filtered.map((option) => {
            const selected = selectedIds.includes(option.id);
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onToggle(option.id)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  selected
                    ? "border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-500"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#243044] dark:bg-[#111827] dark:text-slate-200 dark:hover:bg-[#1A2234]"
                )}
                style={!selected && option.color ? { borderColor: option.color } : undefined}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      ) : (
        <p className="text-xs text-slate-500 dark:text-slate-400">{emptyLabel}</p>
      )}
    </div>
  );
};

