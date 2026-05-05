"use client"; // Client: filter dropdown interaction state

import { Check, ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";
import type { ConversationFilter } from "../types";

interface ListFiltersProps {
  filter: ConversationFilter;
  filterOpen: boolean;
  onToggleOpen: () => void;
  onUpdateFilter: (filter: ConversationFilter) => void;
}

export const ListFilters = ({
  filter,
  filterOpen,
  onToggleOpen,
  onUpdateFilter,
}: ListFiltersProps) => {
  const t = useTranslations("messaging");
  const filterOptions: { value: ConversationFilter; label: string }[] = [
    { value: "all", label: t("filterAll") },
    { value: "open", label: t("filterOpen") },
    { value: "closed", label: t("filterClosed") },
  ];

  const activeFilterLabel =
    filterOptions.find((option) => option.value === filter)?.label ?? t("filterAll");

  return (
    <div className="flex justify-end">
      <div className="relative">
        <button
          aria-expanded={filterOpen}
          aria-haspopup="listbox"
          className={cn(
            "flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700",
            "hover:border-slate-300 hover:bg-slate-50",
            "dark:border-navy-600 dark:bg-navy-700 dark:text-slate-300 dark:hover:bg-navy-600",
            filterOpen && "border-teal-700 dark:border-teal-700"
          )}
          onClick={onToggleOpen}
          type="button"
        >
          <span className="text-slate-400 dark:text-slate-500">{t("filterShow")}</span>
          <span className="text-slate-700 dark:text-slate-200">{activeFilterLabel}</span>
          <ChevronDown
            className={cn(
              "h-3.5 w-3.5 text-slate-400 transition-transform",
              filterOpen && "rotate-180"
            )}
            strokeWidth={1.5}
          />
        </button>

        {filterOpen ? (
          <div
            className={cn(
              "absolute right-0 top-full z-20 mt-1 min-w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-md",
              "dark:border-navy-600 dark:bg-navy-800"
            )}
            role="listbox"
          >
            {filterOptions.map((option) => (
              <button
                aria-selected={filter === option.value}
                className={cn(
                  "flex w-full items-center justify-between gap-3 whitespace-nowrap px-3 py-2.5 text-left text-xs transition-colors",
                  filter === option.value
                    ? "bg-teal-50 text-teal-700 dark:bg-teal-700/15 dark:text-teal-400"
                    : "text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-navy-700"
                )}
                key={option.value}
                onClick={() => onUpdateFilter(option.value)}
                role="option"
                type="button"
              >
                {option.label}
                {filter === option.value ? (
                  <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                ) : null}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
};
