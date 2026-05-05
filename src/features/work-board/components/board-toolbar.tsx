"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { useTranslations } from "next-intl";

import { ButtonLink } from "@/shared/components/ui/button-link";

import type { WorkboardEnhancedTag, WorkboardTech } from "../types";

import type { WorkboardFilters } from "../types";
import { WorkboardView } from "../types";

interface ActiveFilterPill {
  key: keyof WorkboardFilters;
  label: string;
}

interface BoardToolbarProps {
  view: WorkboardView;
  onViewChange: (view: WorkboardView) => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  activeFilterCount: number;
  onToggleFilters: () => void;
  filters: WorkboardFilters;
  onClearFilter: (key: keyof WorkboardFilters) => void;
  techs: WorkboardTech[];
  allTags: WorkboardEnhancedTag[];
  createRepairOrderHref?: string;
}

const VIEW_OPTIONS: { value: WorkboardView; labelKey: string }[] = [
  { value: WorkboardView.KANBAN, labelKey: "viewKanban" },
  { value: WorkboardView.LIST, labelKey: "viewList" },
  { value: WorkboardView.TILES, labelKey: "viewTiles" },
  { value: WorkboardView.THROUGHPUT, labelKey: "viewThroughput" },
];

function buildActivePills(
  filters: WorkboardFilters,
  techs: WorkboardTech[],
  allTags: WorkboardEnhancedTag[],
  t: (key: string) => string
): ActiveFilterPill[] {
  const pills: ActiveFilterPill[] = [];
  if (filters.techs.length > 0) {
    const names = filters.techs
      .map((id) => techs.find((t) => t._id === id)?.initials ?? id)
      .join(", ");
    pills.push({ key: "techs", label: `${t("filterTechnicians")}: ${names}` });
  }
  if (filters.priorities.length > 0) {
    const names = filters.priorities
      .map((id) => allTags.find((t) => t._id === id)?.name ?? id)
      .join(", ");
    pills.push({ key: "priorities", label: `${t("filterPriorities")}: ${names}` });
  }
  if (filters.authorizationStatus) {
    pills.push({
      key: "authorizationStatus",
      label: `${t("filterAuthorization")}: ${t(`filterAuth_${filters.authorizationStatus}`)}`,
    });
  }
  if (filters.orderStatus) {
    pills.push({
      key: "orderStatus",
      label: `${t("filterOrderStatus")}: ${t(`filterOrder_${filters.orderStatus}`)}`,
    });
  }
  if (filters.finalizeType.length > 0) {
    pills.push({
      key: "finalizeType",
      label: `${t("filterPaymentStatus")}: ${filters.finalizeType.length}`,
    });
  }
  if (filters.tags.length > 0) {
    pills.push({ key: "tags", label: `${t("filterServiceTags")}: ${filters.tags.length}` });
  }
  if (filters.customerTags.length > 0) {
    pills.push({
      key: "customerTags",
      label: `${t("filterCustomerTags")}: ${filters.customerTags.length}`,
    });
  }
  if (filters.serviceWriter) {
    const sw = techs.find((t) => t._id === filters.serviceWriter);
    pills.push({
      key: "serviceWriter",
      label: `${t("filterServiceWriter")}: ${sw ? `${sw.firstName} ${sw.lastName}` : filters.serviceWriter}`,
    });
  }
  return pills;
}

export const BoardToolbar = ({
  view,
  onViewChange,
  searchTerm,
  onSearchChange,
  activeFilterCount,
  onToggleFilters,
  filters,
  onClearFilter,
  techs,
  allTags,
  createRepairOrderHref,
}: BoardToolbarProps) => {
  const t = useTranslations("workBoard");
  const tRepairOrders = useTranslations("repairOrders");
  const pills = buildActivePills(filters, techs, allTags, t);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3">
        {/* View toggle */}
        <div
          className="flex rounded-lg border border-slate-200 dark:border-[#243044]"
          role="group"
          aria-label={t("viewGroupLabel")}
        >
          {VIEW_OPTIONS.map((opt) => {
            const active = view === opt.value;
            return (
              <button
                key={opt.value}
                onClick={() => onViewChange(opt.value)}
                className={`px-3 py-1.5 text-xs font-semibold transition-colors first:rounded-l-lg last:rounded-r-lg ${
                  active
                    ? "bg-teal-700 text-white dark:bg-teal-600"
                    : "bg-white text-slate-600 hover:bg-slate-50 dark:bg-[#111827] dark:text-slate-300 dark:hover:bg-[#1A2234]"
                }`}
              >
                {t(opt.labelKey)}
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative min-w-[180px] max-w-xs flex-1">
          <Search
            className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 dark:text-slate-500"
            strokeWidth={1.5}
          />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 dark:border-[#243044] dark:bg-[#111827] dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-teal-400 dark:focus:ring-teal-400"
            aria-label={t("searchLabel")}
          />
        </div>

        <div className="ml-auto flex items-center gap-2">
          {/* Filters */}
          <button
            onClick={onToggleFilters}
            className={`relative inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
              activeFilterCount > 0
                ? "border-teal-300 bg-teal-50 text-teal-700 dark:border-teal-600 dark:bg-teal-900/30 dark:text-teal-300"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-[#243044] dark:bg-[#111827] dark:text-slate-400 dark:hover:bg-[#1A2234]"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.5} />
            {t("filters")}
            {activeFilterCount > 0 && (
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-teal-600 text-[10px] font-bold text-white dark:bg-teal-500">
                {activeFilterCount}
              </span>
            )}
          </button>

          {createRepairOrderHref ? (
            <ButtonLink
              href={createRepairOrderHref}
              variant="primary"
              size="sm"
              force3d
            >
              {tRepairOrders("create.newButton")}
            </ButtonLink>
          ) : null}
        </div>
      </div>

      {/* Active filter pills */}
      {pills.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {pills.map((pill) => (
            <span
              key={pill.key}
              className="flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-700 dark:bg-teal-900/30 dark:text-teal-300"
            >
              {pill.label}
              <button
                onClick={() => onClearFilter(pill.key)}
                className="rounded-full p-0.5 transition-colors hover:bg-teal-200/60 dark:hover:bg-teal-700/40"
                aria-label={t("filterRemove")}
              >
                <X className="h-3 w-3" strokeWidth={1.5} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
