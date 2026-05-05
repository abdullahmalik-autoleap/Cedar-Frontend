"use client";



import { Button } from "@/shared/components/ui/button";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import type { TechTimeLogBody } from "../types/api-report-types";
import { FilterBar } from "@/shared/components/ui/filter-bar";
import { FilterInlinePanel } from "@/shared/components/ui/filter-inline-panel";
import { FilterSection } from "@/shared/components/ui/filter-section";
import { KpiMetric } from "@/shared/components/ui/kpi-metric";
import { KpiMetricSkeleton } from "@/shared/components/ui/kpi-metric";
import { PersonSelect } from "@/shared/components/ui/person-select";
import { useReferenceData } from "@/shared/hooks/use-reference-data";
import { useUrlFilters, type UrlFilterFieldSchema } from "@/shared/hooks/use-url-filters";
import { toError } from "@/shared/lib/to-error";
import { useLocation } from "@/shared/providers/location-provider";

import { useReportsRange } from "../hooks/use-reports-range";
import { useTechTimeKpi, useTechTimeList } from "../hooks/use-tech-time-report";
import { generateHeadline } from "../lib/report-headline";
import { getPriorReportsRange } from "../lib/reports-period";
import { ReportHeadline } from "./report-headline";
import { ReportPageHeader } from "./report-page-header";

interface TechTimeFilters {
  tech: string;
}

export const TechTimeReportScreen = () => {
  const t = useTranslations("reports.techTime");
  const filterT = useTranslations("reports.filters");
  const { startIso, endIso } = useReportsRange();
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();
  const [filterOpen, setFilterOpen] = useState(false);
  const { techs } = useReferenceData(selectedCompanyId, selectedShopId, locationLoading);

  const { filters, setFilter, removeFilter, clearAll, activeCount, activePills } =
    useUrlFilters<TechTimeFilters>([
      {
        key: "tech",
        label: filterT("tech"),
        type: "string",
        defaultValue: "",
        toPillValue: (value: string | string[] | boolean) => {
          if (typeof value !== "string" || !value) return null;
          const tech = techs.find((entry) => entry._id === value);
          return tech ? `${tech.firstName} ${tech.lastName}` : value;
        },
      },
    ] as UrlFilterFieldSchema[]);

  const body = useMemo((): TechTimeLogBody | null => {
    if (!selectedShopId) return null;
    return {
      startDate: startIso,
      endDate: endIso,
      skip: 0,
      limit: 50,
      sortField: "startTime",
      sortOrder: -1,
      shopIds: [selectedShopId],
      tech: filters.tech || null,
    };
  }, [endIso, filters.tech, selectedShopId, startIso]);

  const kpiQ = useTechTimeKpi(body, selectedCompanyId, selectedShopId, locationLoading);
  const listQ = useTechTimeList(body, selectedCompanyId, selectedShopId, locationLoading);
  const priorRange = useMemo(() => getPriorReportsRange(startIso, endIso), [endIso, startIso]);
  const priorBody = useMemo((): TechTimeLogBody | null => {
    if (!body) return null;
    return {
      ...body,
      startDate: priorRange?.startDate ?? startIso,
      endDate: priorRange?.endDate ?? endIso,
    };
  }, [body, endIso, priorRange?.endDate, priorRange?.startDate, startIso]);
  const priorKpiQ = useTechTimeKpi(priorBody, selectedCompanyId, selectedShopId, locationLoading);

  const fmtHrs = (n: number | undefined) =>
    n == null || Number.isNaN(n) ? "—" : `${Math.round(n * 10) / 10}h`;

  const fmtPct = (n: number | undefined) =>
    n == null || Number.isNaN(n) ? "—" : `${Math.round(n * 10) / 10}%`;

  return (
    <div data-testid="tech-time-report-screen">
      <ReportPageHeader
        title={t("title")}
        subtitle={t("subtitle")}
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
        <FilterSection title={filterT("tech")} count={filters.tech ? 1 : 0}>
          <PersonSelect
            items={techs}
            selected={filters.tech ? [filters.tech] : []}
            onSelect={(id) => setFilter("tech", id === filters.tech ? "" : id)}
            placeholder={filterT("all")}
            summaryLabel={
              filters.tech
                ? techs
                    .filter((tech) => tech._id === filters.tech)
                    .map((tech) => `${tech.firstName} ${tech.lastName}`)[0] ?? null
                : null
            }
            multi={false}
          />
        </FilterSection>
          </FilterInlinePanel>
        }
      />

      {!selectedShopId ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("noShop")}</p>
      ) : (
        <>
          {kpiQ.isLoading ? (
            <section className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <KpiMetricSkeleton key={idx} />
              ))}
            </section>
          ) : kpiQ.error ? (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
              <p>{t("error", { message: toError(kpiQ.error)?.message ?? "Unknown error" })}</p>
              <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void kpiQ.refetch()}>{t("retry")}</Button>
            </div>
          ) : kpiQ.data ? (
            <div className="mb-6 space-y-4">
              <ReportHeadline
                {...generateHeadline(
                  [
                    {
                      label: t("billableHours"),
                      current: kpiQ.data.totalBillableHours,
                      prior: priorKpiQ.data?.totalBillableHours,
                      formattedCurrent: fmtHrs(kpiQ.data.totalBillableHours),
                    },
                    {
                      label: t("efficiency"),
                      current: kpiQ.data.efficiency,
                      prior: priorKpiQ.data?.efficiency,
                      actionHint: "Check if techs are being fully scheduled.",
                    },
                  ],
                  t("headlineFallback")
                )}
              />
              <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
                <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("kpiHeading")}</h2>
                <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <Metric
                    label={t("clockedHours")}
                    value={fmtHrs(kpiQ.data.totalClockedHours)}
                    delta={pctDelta(kpiQ.data.totalClockedHours, priorKpiQ.data?.totalClockedHours)}
                    helpText={t("helpClockedHours")}
                  />
                  <Metric
                    label={t("billableHours")}
                    value={fmtHrs(kpiQ.data.totalBillableHours)}
                    delta={pctDelta(kpiQ.data.totalBillableHours, priorKpiQ.data?.totalBillableHours)}
                    helpText={t("helpBillableHours")}
                  />
                  <Metric
                    label={t("estimatedHours")}
                    value={fmtHrs(kpiQ.data.totalEstimatedHours)}
                    delta={pctDelta(kpiQ.data.totalEstimatedHours, priorKpiQ.data?.totalEstimatedHours)}
                    helpText={t("helpEstimatedHours")}
                  />
                  <Metric
                    label={t("efficiency")}
                    value={fmtPct(kpiQ.data.efficiency)}
                    delta={pctDelta(kpiQ.data.efficiency, priorKpiQ.data?.efficiency)}
                    helpText={t("helpEfficiency")}
                  />
                </dl>
              </section>
            </div>
          ) : null}

          <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("listHeading")}</h2>
            {listQ.error ? (
              <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
                <p>{t("listError", { message: toError(listQ.error)?.message ?? "Unknown error" })}</p>
              </div>
            ) : listQ.isLoading ? (
              <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">{t("loading")}</p>
            ) : !listQ.data?.records?.length ? (
              <p className="mt-3 text-sm text-gray-500 dark:text-gray-400" role="status">{t("empty")}</p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colTech")}</th>
                      <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colRo")}</th>
                      <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colService")}</th>
                      <th className="py-2 pr-2 text-right font-medium text-gray-600 dark:text-gray-300">{t("colClocked")}</th>
                      <th className="py-2 text-right font-medium text-gray-600 dark:text-gray-300">{t("colBillable")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {listQ.data.records.map((row, idx) => (
                      <tr key={row._id ?? idx} className="border-b border-gray-100 dark:border-gray-800">
                        <td className="py-2 pr-2 text-gray-900 dark:text-gray-100">{row.techName ?? "—"}</td>
                        <td className="py-2 pr-2 font-mono text-gray-700 dark:text-gray-200">{row.roCode ?? "—"}</td>
                        <td className="py-2 pr-2 text-gray-700 dark:text-gray-200">{row.serviceName ?? "—"}</td>
                        <td className="py-2 pr-2 text-right font-mono text-gray-900 dark:text-gray-100">{fmtHrs(row.clockedHours)}</td>
                        <td className="py-2 text-right font-mono text-gray-900 dark:text-gray-100">{fmtHrs(row.billableHours)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};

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
