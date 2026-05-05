"use client";



import { Button } from "@/shared/components/ui/button";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useMemo, useState } from "react";

import { formatDashboardCurrency } from "@/features/dashboard/lib/dashboard-formatters";
import { KpiMetric } from "@/shared/components/ui/kpi-metric";
import { KpiMetricSkeleton } from "@/shared/components/ui/kpi-metric";
import type { ProfitabilityMarginBlock } from "../types/api-report-types";
import { FilterBar } from "@/shared/components/ui/filter-bar";
import { FilterInlinePanel } from "@/shared/components/ui/filter-inline-panel";
import { FilterSection } from "@/shared/components/ui/filter-section";
import { PersonSelect } from "@/shared/components/ui/person-select";
import { SingleSelectGroup } from "@/shared/components/ui/single-select-group";
import { useReferenceData } from "@/shared/hooks/use-reference-data";
import { useUrlFilters, type UrlFilterFieldSchema } from "@/shared/hooks/use-url-filters";
import { toError } from "@/shared/lib/to-error";
import { useLocation } from "@/shared/providers/location-provider";

import { useReportsRange } from "../hooks/use-reports-range";
import { useReportsProfitabilityStats } from "../hooks/use-reports-profitability";
import { profitabilityBlocksToCsv } from "../lib/profitability-export";
import { generateHeadline } from "../lib/report-headline";
import { getPriorReportsRange } from "../lib/reports-period";
import { ReportHeadline } from "./report-headline";
import { ReportPageHeader } from "./report-page-header";

interface ProfitabilityFilters {
  serviceWriter: string;
  isFleetCustomer: string;
  isPaidFull: boolean;
  isUnpaid: boolean;
  isPaidPartial: boolean;
  profitabilityUseWorkedHours: boolean;
}

export const ProfitabilityReportScreen = () => {
  const t = useTranslations("reports.profitability");
  const filterT = useTranslations("reports.filters");
  const locale = useLocale();
  const { startIso, endIso, dateType } = useReportsRange();
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();
  const [filterOpen, setFilterOpen] = useState(false);
  const { techs } = useReferenceData(selectedCompanyId, selectedShopId, locationLoading);

  const filterSchema = useMemo<UrlFilterFieldSchema[]>(
    () => [
      {
        key: "serviceWriter",
        label: filterT("serviceWriter"),
        type: "string",
        defaultValue: "",
        toPillValue: (value: string | string[] | boolean) => {
          if (typeof value !== "string" || !value) return null;
          const tech = techs.find((entry) => entry._id === value);
          return tech ? `${tech.firstName} ${tech.lastName}` : value;
        },
      },
      {
        key: "isFleetCustomer",
        label: filterT("fleet"),
        type: "string",
        defaultValue: "",
        toPillValue: (value: string | string[] | boolean) => {
          if (typeof value !== "string" || !value) return null;
          if (value === "fleet") return filterT("fleetOnly");
          if (value === "retail") return filterT("retailOnly");
          return value;
        },
      },
      { key: "isPaidFull", label: filterT("paidFull"), type: "boolean", defaultValue: false },
      { key: "isUnpaid", label: filterT("unpaid"), type: "boolean", defaultValue: false },
      { key: "isPaidPartial", label: filterT("paidPartial"), type: "boolean", defaultValue: false },
      {
        key: "profitabilityUseWorkedHours",
        label: filterT("workedHoursMode"),
        type: "boolean",
        defaultValue: true,
        toPillValue: (value: string | string[] | boolean) =>
          typeof value === "boolean" ? (value ? filterT("workedHours") : filterT("estimatedHours")) : null,
      },
    ],
    [filterT, techs]
  );

  const { filters, setFilter, removeFilter, clearAll, activeCount, activePills } =
    useUrlFilters<ProfitabilityFilters>(filterSchema);

  const params = useMemo(() => {
    if (!selectedShopId) return null;
    return {
      startDate: startIso,
      endDate: endIso,
      shopIds: selectedShopId,
      page: 1,
      limit: 15,
      sortField: "title",
      sortOrder: 1,
      dateType,
      profitabilityUseWorkedHours: filters.profitabilityUseWorkedHours,
      serviceWriter: filters.serviceWriter,
      isFleetCustomer:
        filters.isFleetCustomer === "fleet"
          ? "fleet"
          : filters.isFleetCustomer === "retail"
            ? "retail"
            : "",
      isPaidFull: filters.isPaidFull,
      isUnpaid: filters.isUnpaid,
      isPaidPartial: filters.isPaidPartial,
    };
  }, [selectedShopId, startIso, endIso, dateType, filters]);

  const q = useReportsProfitabilityStats(params, selectedCompanyId, selectedShopId, locationLoading);
  const priorRange = useMemo(() => getPriorReportsRange(startIso, endIso), [endIso, startIso]);
  const priorParams = useMemo(() => {
    if (!params) return null;
    return {
      ...params,
      startDate: priorRange?.startDate ?? startIso,
      endDate: priorRange?.endDate ?? endIso,
    };
  }, [endIso, params, priorRange?.endDate, priorRange?.startDate, startIso]);
  const priorQ = useReportsProfitabilityStats(
    priorParams,
    selectedCompanyId,
    selectedShopId,
    locationLoading
  );

  const fmt$ = (n: number | undefined) =>
    n == null || Number.isNaN(n) ? "—" : formatDashboardCurrency(n, locale);

  const handleExport = useCallback(() => {
    const blocks: ProfitabilityMarginBlock[] = [];
    if (q.data?.queryMargin) blocks.push(q.data.queryMargin);
    if (q.data?.totalMargin) blocks.push(q.data.totalMargin);
    if (blocks.length === 0) return;
    const csv = profitabilityBlocksToCsv(blocks);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `profitability-${startIso}-${endIso}.csv`;
    a.click();
    queueMicrotask(() => URL.revokeObjectURL(url));
  }, [q.data?.queryMargin, q.data?.totalMargin, endIso, startIso]);

  const qm = q.data?.queryMargin;

  return (
    <div data-testid="profitability-report-screen">
      <ReportPageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        actions={
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={!qm && !q.data?.totalMargin}
            onClick={handleExport}
          >
            {t("exportCsv")}
          </Button>
        }
        filterBar={
          <FilterBar
            filtersLabel={filterT("filters")}
            clearAllLabel={filterT("clearAll")}
            removeLabel={filterT("remove")}
            activeCount={activeCount}
            pills={activePills}
            onRemovePill={removeFilter}
            onClearAll={clearAll}
            onTogglePanel={() => setFilterOpen((value) => !value)}
          />
        }
        filterPanel={
          <FilterInlinePanel
            isOpen={filterOpen}
            onClose={() => setFilterOpen(false)}
            title={filterT("panelTitle")}
            clearAllLabel={filterT("clearAll")}
            closeLabel={filterT("close")}
            activeCount={activeCount}
            onClearAll={clearAll}
          >
        <FilterSection title={filterT("serviceWriter")} count={filters.serviceWriter ? 1 : 0}>
          <PersonSelect
            items={techs}
            selected={filters.serviceWriter ? [filters.serviceWriter] : []}
            onSelect={(id) => setFilter("serviceWriter", id === filters.serviceWriter ? "" : id)}
            placeholder={filterT("all")}
            summaryLabel={
              filters.serviceWriter
                ? techs
                    .filter((tech) => tech._id === filters.serviceWriter)
                    .map((tech) => `${tech.firstName} ${tech.lastName}`)[0] ?? null
                : null
            }
            multi={false}
          />
        </FilterSection>

        <FilterSection title={filterT("fleet")} count={filters.isFleetCustomer ? 1 : 0}>
          <SingleSelectGroup
            options={[
              { value: "fleet", label: filterT("fleetOnly") },
              { value: "retail", label: filterT("retailOnly") },
            ]}
            selected={filters.isFleetCustomer}
            onSelect={(value) =>
              setFilter("isFleetCustomer", value === filters.isFleetCustomer ? "" : value)
            }
            allLabel={filterT("all")}
            onSelectAll={() => setFilter("isFleetCustomer", "")}
          />
        </FilterSection>

        <FilterSection
          title={filterT("paymentStatus")}
          count={[filters.isPaidFull, filters.isUnpaid, filters.isPaidPartial].filter(Boolean).length}
        >
          <div className="flex flex-col gap-1.5">
            <label className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-xs text-gray-700 hover:bg-slate-50 dark:text-gray-300 dark:hover:bg-gray-800">
              <input
                type="checkbox"
                checked={filters.isPaidFull}
                onChange={() => setFilter("isPaidFull", !filters.isPaidFull)}
                className="h-3.5 w-3.5 rounded border-gray-300 text-teal-600 focus:ring-teal-500 dark:border-gray-600 dark:bg-gray-800"
              />
              {filterT("paidFull")}
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-xs text-gray-700 hover:bg-slate-50 dark:text-gray-300 dark:hover:bg-gray-800">
              <input
                type="checkbox"
                checked={filters.isPaidPartial}
                onChange={() => setFilter("isPaidPartial", !filters.isPaidPartial)}
                className="h-3.5 w-3.5 rounded border-gray-300 text-teal-600 focus:ring-teal-500 dark:border-gray-600 dark:bg-gray-800"
              />
              {filterT("paidPartial")}
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-xs text-gray-700 hover:bg-slate-50 dark:text-gray-300 dark:hover:bg-gray-800">
              <input
                type="checkbox"
                checked={filters.isUnpaid}
                onChange={() => setFilter("isUnpaid", !filters.isUnpaid)}
                className="h-3.5 w-3.5 rounded border-gray-300 text-teal-600 focus:ring-teal-500 dark:border-gray-600 dark:bg-gray-800"
              />
              {filterT("unpaid")}
            </label>
          </div>
        </FilterSection>

        <FilterSection title={filterT("workedHoursMode")} count={filters.profitabilityUseWorkedHours ? 0 : 1}>
          <SingleSelectGroup
            options={[
              { value: "true", label: filterT("workedHours") },
              { value: "false", label: filterT("estimatedHours") },
            ]}
            selected={String(filters.profitabilityUseWorkedHours)}
            onSelect={(value) => setFilter("profitabilityUseWorkedHours", value === "true")}
          />
        </FilterSection>
          </FilterInlinePanel>
        }
      />

      {!selectedShopId ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("noShop")}</p>
      ) : q.isLoading ? (
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <KpiMetricSkeleton key={idx} />
          ))}
        </section>
      ) : q.error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          <p>{t("error", { message: toError(q.error)?.message ?? "Unknown error" })}</p>
          <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void q.refetch()}>{t("retry")}</Button>
        </div>
      ) : !qm && !q.data?.totalMargin ? (
        <p className="text-sm text-gray-500 dark:text-gray-400" role="status">{t("empty")}</p>
      ) : (
        <div className="space-y-4">
          <ReportHeadline
            {...generateHeadline(
              [
                {
                  label: t("totalGrossProfit"),
                  current: qm?.totalGrossProfit,
                  prior: priorQ.data?.queryMargin?.totalGrossProfit,
                  formattedCurrent: fmt$(qm?.totalGrossProfit),
                },
                {
                  label: t("totalMarginPct"),
                  current: qm?.totalMargin,
                  prior: priorQ.data?.queryMargin?.totalMargin,
                  actionHint: "Review your costs and pricing strategy.",
                },
              ],
              t("headlineFallback")
            )}
          />
          <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("queryHeading")}</h2>
            {q.data?.metaData?.queryMarginDocumentCount != null ? (
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                {t("roCount", { count: q.data.metaData.queryMarginDocumentCount })}
              </p>
            ) : null}
            <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Metric label={t("totalNetRevenue")} value={fmt$(qm?.totalNetRevenue)} delta={pctDelta(qm?.totalNetRevenue, priorQ.data?.queryMargin?.totalNetRevenue)} helpText={t("helpTotalNetRevenue")} />
              <Metric label={t("totalCost")} value={fmt$(qm?.totalCost)} delta={pctDelta(qm?.totalCost, priorQ.data?.queryMargin?.totalCost)} helpText={t("helpTotalCost")} />
              <Metric label={t("totalGrossProfit")} value={fmt$(qm?.totalGrossProfit)} delta={pctDelta(qm?.totalGrossProfit, priorQ.data?.queryMargin?.totalGrossProfit)} helpText={t("helpTotalGrossProfit")} />
              <Metric label={t("totalMarginPct")} value={pct(qm?.totalMargin)} delta={pctDelta(qm?.totalMargin, priorQ.data?.queryMargin?.totalMargin)} helpText={t("helpTotalMarginPct")} />
              <Metric label={t("partMarginPct")} value={pct(qm?.partMargin)} delta={pctDelta(qm?.partMargin, priorQ.data?.queryMargin?.partMargin)} helpText={t("helpPartMarginPct")} />
              <Metric label={t("laborMarginPct")} value={pct(qm?.laborMargin)} delta={pctDelta(qm?.laborMargin, priorQ.data?.queryMargin?.laborMargin)} helpText={t("helpLaborMarginPct")} />
            </dl>
          </section>
        </div>
      )}
    </div>
  );
};

function pct(n: number | undefined): string {
  if (n == null || Number.isNaN(n)) return "—";
  return `${Math.round(n * 10) / 10}%`;
}

function Metric({
  label,
  value,
  delta,
  helpText,
}: {
  label: string;
  value: string;
  delta?: string | null;
  helpText?: string;
}) {
  return <KpiMetric label={label} value={value} delta={delta} helpText={helpText} />;
}

function pctDelta(current: number | undefined, prior: number | undefined): string | null {
  if (current == null || prior == null || prior === 0) return null;
  const pctValue = ((current - prior) / Math.abs(prior)) * 100;
  const rounded = Math.round(pctValue * 10) / 10;
  return `${rounded > 0 ? "+" : ""}${rounded}%`;
}
