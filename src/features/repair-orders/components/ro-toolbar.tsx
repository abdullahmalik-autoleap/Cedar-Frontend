"use client";

import type { ReactNode } from "react";
import { CalendarDays, Filter, Search, SlidersHorizontal, X } from "lucide-react";
import { useTranslations } from "next-intl";

import { ButtonLink } from "@/shared/components/ui/button-link";
import { cn } from "@/shared/lib/cn";

import type { WorkboardEnhancedTag, WorkboardTech, WorkflowColumn } from "../lib/mock-types";

import type { RoFilters } from "../types";

interface ActiveFilterPill {
  key: keyof RoFilters;
  label: string;
}

interface RoToolbarProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  startDate: string;
  onStartDateChange: (v: string) => void;
  endDate: string;
  onEndDateChange: (v: string) => void;
  activeFilterCount: number;
  onToggleFilters: () => void;
  filters: RoFilters;
  onClearFilter: (key: keyof RoFilters) => void;
  techs: WorkboardTech[];
  allTags: WorkboardEnhancedTag[];
  workflows: WorkflowColumn[];
  disabled?: boolean;
  createRepairOrderHref?: string;
  extraActions?: ReactNode;
}

function buildActivePills(
  filters: RoFilters,
  techs: WorkboardTech[],
  workflows: WorkflowColumn[],
  t: (key: string) => string
): ActiveFilterPill[] {
  const pills: ActiveFilterPill[] = [];
  if (filters.techs.length > 0) {
    const names = filters.techs
      .map((id) => techs.find((tc) => tc._id === id)?.initials ?? id)
      .join(", ");
    pills.push({ key: "techs", label: `${t("filterTechnicians")}: ${names}` });
  }
  if (filters.workFlowStatus) {
    const wf = workflows.find((w) => w._id === filters.workFlowStatus);
    pills.push({
      key: "workFlowStatus",
      label: `${t("filterWorkflow")}: ${wf?.name ?? filters.workFlowStatus}`,
    });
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
    const sw = techs.find((tc) => tc._id === filters.serviceWriter);
    pills.push({
      key: "serviceWriter",
      label: `${t("filterServiceWriter")}: ${sw ? `${sw.firstName} ${sw.lastName}` : filters.serviceWriter}`,
    });
  }
  return pills;
}

const DATE_BTN =
  "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-teal-950 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-[#243044] dark:bg-[#111827] dark:text-teal-100 dark:hover:bg-[#1A2234]";

export const RoToolbar = ({
  searchTerm,
  onSearchChange,
  startDate,
  onStartDateChange,
  endDate,
  onEndDateChange,
  activeFilterCount,
  onToggleFilters,
  filters,
  onClearFilter,
  techs,
  workflows,
  disabled,
  createRepairOrderHref,
  extraActions,
}: RoToolbarProps) => {
  const t = useTranslations("repairOrders");
  const pills = buildActivePills(filters, techs, workflows, t);

  return (
    <div className="border-b border-slate-100 px-4 py-4 dark:border-[#243044]">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-3">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            strokeWidth={1.5}
            aria-hidden
          />
          <label htmlFor="ro-toolbar-search" className="sr-only">
            {t("searchLabel")}
          </label>
          <input
            id="ro-toolbar-search"
            type="search"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t("searchPlaceholder")}
            disabled={disabled}
            className="h-8 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30 disabled:opacity-50 dark:border-[#243044] dark:bg-[#111827] dark:text-slate-100 dark:placeholder:text-slate-500"
            autoComplete="off"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
          <label className={cn(DATE_BTN, "cursor-pointer")}>
            <CalendarDays className="h-3.5 w-3.5 text-teal-800 dark:text-teal-300" strokeWidth={1.5} />
            <input
              type="date"
              value={startDate}
              onChange={(e) => onStartDateChange(e.target.value)}
              disabled={disabled}
              className="w-[7rem] bg-transparent text-xs focus:outline-none disabled:opacity-50"
              aria-label={t("filterDateFrom")}
            />
          </label>
          <span className="text-xs text-slate-400 dark:text-slate-500">–</span>
          <label className={cn(DATE_BTN, "cursor-pointer")}>
            <CalendarDays className="h-3.5 w-3.5 text-teal-800 dark:text-teal-300" strokeWidth={1.5} />
            <input
              type="date"
              value={endDate}
              onChange={(e) => onEndDateChange(e.target.value)}
              disabled={disabled}
              className="w-[7rem] bg-transparent text-xs focus:outline-none disabled:opacity-50"
              aria-label={t("filterDateTo")}
            />
          </label>

          <button
            type="button"
            onClick={onToggleFilters}
            disabled={disabled}
            className={cn(
              "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold shadow-sm transition-colors disabled:opacity-50",
              activeFilterCount > 0
                ? "border-teal-300 bg-teal-50 text-teal-700 dark:border-teal-600 dark:bg-teal-900/30 dark:text-teal-300"
                : "border-slate-200 bg-white text-teal-950 hover:bg-slate-50 dark:border-[#243044] dark:bg-[#111827] dark:text-teal-100 dark:hover:bg-[#1A2234]"
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-teal-800 dark:text-teal-300" strokeWidth={1.5} />
            {t("filters")}
            {activeFilterCount > 0 ? (
              <span className="rounded-full bg-teal-100 px-1.5 text-xs font-semibold text-teal-900 dark:bg-teal-900/50 dark:text-teal-200">
                {activeFilterCount}
              </span>
            ) : null}
          </button>

          {extraActions}

          {createRepairOrderHref ? (
            <ButtonLink
              href={createRepairOrderHref}
              variant="primary"
              size="sm"
              force3d
              aria-disabled={disabled || undefined}
              className={cn(disabled && "pointer-events-none opacity-50")}
            >
              {t("create.newButton")}
            </ButtonLink>
          ) : null}
        </div>
      </div>

      {pills.length > 0 ? (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-50 pt-3 dark:border-[#243044]/80">
          {pills.map((pill) => (
            <span
              key={pill.key}
              className="brand-neutral inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-teal-100 px-3 text-sm font-medium text-teal-900 dark:bg-teal-900/40 dark:text-teal-100"
            >
              <Filter className="h-3.5 w-3.5 opacity-70" strokeWidth={1.5} aria-hidden />
              {pill.label}
              <button
                type="button"
                onClick={() => onClearFilter(pill.key)}
                className="rounded-full p-0.5 hover:bg-teal-200/80 dark:hover:bg-teal-800/60"
                aria-label={t("filterRemove")}
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
};
