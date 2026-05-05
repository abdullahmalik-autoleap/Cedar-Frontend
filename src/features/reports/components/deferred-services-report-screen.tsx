"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState, type ComponentProps } from "react";

import { formatDashboardCurrency } from "@/features/dashboard/lib/dashboard-formatters";
import { useDeferredServicesReport } from "@/features/reports/hooks/use-deferred-services-report";
import { Button } from "@/shared/components/ui/button";
import { FilterBar } from "@/shared/components/ui/filter-bar";
import { FilterChipGroup } from "@/shared/components/ui/filter-chip-group";
import { FilterInlinePanel } from "@/shared/components/ui/filter-inline-panel";
import { FilterSection } from "@/shared/components/ui/filter-section";
import { InsightCard } from "@/shared/components/ui/insight-card";
import { KpiMetric, type KpiMetricStatus } from "@/shared/components/ui/kpi-metric";
import { KpiMetricSkeleton } from "@/shared/components/ui/kpi-metric";
import { PersonSelect } from "@/shared/components/ui/person-select";
import { SortableTh } from "@/shared/components/ui/sortable-th";
import { useUrlFilters, type UrlFilterFieldSchema } from "@/shared/hooks/use-url-filters";
import { toError } from "@/shared/lib/to-error";
import { useLocation } from "@/shared/providers/location-provider";

import type { DeferredServiceRow, ServiceCloseRatioRow } from "../types/api-report-types";
import { rowsToCsv } from "../lib/profitability-export";
import { ReportHeadline } from "./report-headline";
import { ReportPageHeader } from "./report-page-header";

interface DeferredFilters {
  status: string[];
  writer: string;
  service: string;
}

type TabId = "all" | "serviceType" | "advisor";
type SortOrder = 1 | -1;

interface SortState {
  field: string;
  order: SortOrder;
}

const DETAIL_SORT_DEFAULT: SortState = { field: "deferredDate", order: -1 };
const CLOSE_RATIO_SORT_DEFAULT: SortState = { field: "serviceCloseRatio", order: 1 };

export const DeferredServicesReportScreen = () => {
  const t = useTranslations("reports.deferredServices");
  const filterT = useTranslations("reports.filters");
  const locale = useLocale();
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();
  const [filterOpen, setFilterOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>("all");
  const [detailSort, setDetailSort] = useState<SortState>(DETAIL_SORT_DEFAULT);
  const [serviceSort, setServiceSort] = useState<SortState>(CLOSE_RATIO_SORT_DEFAULT);
  const [advisorSort, setAdvisorSort] = useState<SortState>(CLOSE_RATIO_SORT_DEFAULT);

  const { filters, setFilter, toggleArrayItem, removeFilter, clearAll, activeCount, activePills } =
    useUrlFilters<DeferredFilters>([
      {
        key: "status",
        label: t("status"),
        type: "string[]",
        defaultValue: [],
        toPillValue: (value: string | string[] | boolean) =>
          Array.isArray(value) && value.length > 0 ? value.map((entry) => t(`status${entry}`)).join(", ") : null,
      },
      { key: "writer", label: filterT("serviceWriter"), type: "string", defaultValue: "" },
      { key: "service", label: t("colService"), type: "string", defaultValue: "" },
    ] as UrlFilterFieldSchema[]);

  const report = useDeferredServicesReport(
    selectedCompanyId,
    selectedShopId,
    locationLoading,
    t("headlineFallback")
  );

  const fmt$ = (value: number | undefined) =>
    value == null || Number.isNaN(value) ? "—" : formatDashboardCurrency(value, locale);
  const fmtPct = (value: number | undefined) =>
    value == null || Number.isNaN(value) ? "—" : `${Math.round(value * 10) / 10}%`;
  const priorLabel = t("priorPeriod");

  const writerOptions = useMemo(() => {
    const uniqueWriters = Array.from(new Set(report.deferredRows.map((row) => row.serviceWriter).filter(Boolean)));
    return uniqueWriters.map((name) => {
      const parts = name.split(" ");
      const initials = parts.map((part) => part[0]).join("").slice(0, 2).toUpperCase();
      return { _id: name, firstName: parts[0] ?? name, lastName: parts.slice(1).join(" "), initials };
    });
  }, [report.deferredRows]);

  const filteredRows = useMemo(() => {
    const selectedStatus = filters.status.length > 0 ? filters.status : ["declined", "deferred"];
    return report.deferredRows.filter((row) => {
      if (!selectedStatus.includes(row.serviceStatus)) return false;
      if (filters.writer && row.serviceWriter !== filters.writer) return false;
      if (filters.service && row.serviceTitle !== filters.service) return false;
      return true;
    });
  }, [filters.service, filters.status, filters.writer, report.deferredRows]);

  const sortedRows = useMemo(
    () => [...filteredRows].sort((a, b) => sortDetailRows(a, b, detailSort)),
    [detailSort, filteredRows]
  );

  const serviceRows = useMemo(() => applyCloseRatioFilters(report.closeByService, filters), [filters, report.closeByService]);
  const advisorRows = useMemo(() => applyCloseRatioFilters(report.closeByAdvisor, filters), [filters, report.closeByAdvisor]);
  const sortedServiceRows = useMemo(
    () => [...serviceRows].sort((a, b) => sortCloseRatioRows(a, b, serviceSort)),
    [serviceRows, serviceSort]
  );
  const sortedAdvisorRows = useMemo(
    () => [...advisorRows].sort((a, b) => sortCloseRatioRows(a, b, advisorSort)),
    [advisorRows, advisorSort]
  );

  const statusCounts = useMemo(
    () => ({
      declined: report.deferredRows.filter((row) => row.serviceStatus === "declined").length,
      deferred: report.deferredRows.filter((row) => row.serviceStatus === "deferred").length,
    }),
    [report.deferredRows]
  );

  const handleExportCsv = () => {
    const csv = buildCsv(activeTab, sortedRows, sortedServiceRows, sortedAdvisorRows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `deferred-services-${activeTab}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const loading = locationLoading || report.currentQuery.isLoading;
  const error = report.currentQuery.error;
  const showEmpty = !loading && !error && filteredRows.length === 0;

  return (
    <div data-testid="deferred-services-report-screen">
      <ReportPageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        actions={<Button type="button" variant="secondary" size="sm" onClick={handleExportCsv}>{t("exportCsv")}</Button>}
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
            <FilterSection title={t("status")} count={filters.status.length}>
              <FilterChipGroup
                items={[
                  { id: "declined", label: `${t("statusdeclined")} (${statusCounts.declined})` },
                  { id: "deferred", label: `${t("statusdeferred")} (${statusCounts.deferred})` },
                ]}
                selected={filters.status}
                onToggle={(id) => toggleArrayItem("status", id)}
              />
            </FilterSection>

            <FilterSection title={filterT("serviceWriter")} count={filters.writer ? 1 : 0}>
              <PersonSelect
                items={writerOptions}
                selected={filters.writer ? [filters.writer] : []}
                onSelect={(id) => setFilter("writer", id === filters.writer ? "" : id)}
                placeholder={filterT("all")}
                summaryLabel={filters.writer || null}
                multi={false}
              />
            </FilterSection>
          </FilterInlinePanel>
        }
      />

      {locationLoading ? (
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, idx) => (
            <KpiMetricSkeleton key={idx} />
          ))}
        </section>
      ) : !selectedShopId ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("noShop")}</p>
      ) : loading ? (
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, idx) => (
            <KpiMetricSkeleton key={idx} />
          ))}
        </section>
      ) : error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          <p>{t("error", { message: toError(error)?.message ?? "Unknown error" })}</p>
          <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void report.currentQuery.refetch()}>
            {t("retry")}
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <ReportHeadline primary={report.headline.primary} secondary={report.headline.secondary} />

          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <MetricCard
              label={t("moneyLeftOnTable")}
              value={fmt$(report.currentKpis.moneyLeftOnTable)}
              delta={percentDelta(report.currentKpis.moneyLeftOnTable, report.priorKpis?.moneyLeftOnTable)}
              priorValue={fmt$(report.priorKpis?.moneyLeftOnTable)}
              priorLabel={priorLabel}
              status={statusFromDelta(report.currentKpis.moneyLeftOnTable, report.priorKpis?.moneyLeftOnTable, false)}
              helpText={t("helpMoneyLeftOnTable")}
            />
            <MetricCard
              label={t("declinedAmount")}
              value={fmt$(report.currentKpis.declinedAmount)}
              delta={percentDelta(report.currentKpis.declinedAmount, report.priorKpis?.declinedAmount)}
              priorValue={fmt$(report.priorKpis?.declinedAmount)}
              priorLabel={priorLabel}
              status={statusFromDelta(report.currentKpis.declinedAmount, report.priorKpis?.declinedAmount, false)}
              helpText={t("helpDeclinedAmount")}
            />
            <MetricCard
              label={t("deferredAmount")}
              value={fmt$(report.currentKpis.deferredAmount)}
              delta={percentDelta(report.currentKpis.deferredAmount, report.priorKpis?.deferredAmount)}
              priorValue={fmt$(report.priorKpis?.deferredAmount)}
              priorLabel={priorLabel}
              status={statusFromDelta(report.currentKpis.deferredAmount, report.priorKpis?.deferredAmount, false)}
              helpText={t("helpDeferredAmount")}
            />
            <MetricCard
              label={t("closeRate")}
              value={fmtPct(report.currentKpis.serviceCloseRate)}
              delta={percentDelta(report.currentKpis.serviceCloseRate, report.priorKpis?.serviceCloseRate)}
              priorValue={fmtPct(report.priorKpis?.serviceCloseRate)}
              priorLabel={priorLabel}
              status={statusFromDelta(report.currentKpis.serviceCloseRate, report.priorKpis?.serviceCloseRate, true)}
              helpText={t("helpCloseRate", { count: report.currentKpis.serviceSampleSize })}
            />
            <MetricCard
              label={t("roCloseRate")}
              value={fmtPct(report.currentKpis.roCloseRate)}
              delta={percentDelta(report.currentKpis.roCloseRate, report.priorKpis?.roCloseRate)}
              priorValue={fmtPct(report.priorKpis?.roCloseRate)}
              priorLabel={priorLabel}
              status={statusFromDelta(report.currentKpis.roCloseRate, report.priorKpis?.roCloseRate, true)}
              helpText={t("helpRoCloseRate", { count: report.currentKpis.roSampleSize })}
            />
          </section>

          {report.anomalies.length > 0 ? (
            <section className="space-y-2">
              {report.anomalies.map((anomaly) => (
                <InsightCard
                  key={anomaly.kind}
                  severity={anomaly.kind === "money_left_rising" ? "critical" : "warning"}
                  title={t(`anomalyTitle.${anomaly.kind}`, { delta: fmtPct(anomaly.detail.delta) })}
                  details={[
                    t("anomalyCurrentVsPrior", {
                      current:
                        anomaly.kind === "close_rate_drop" || anomaly.kind === "ro_close_rate_drop"
                          ? fmtPct(anomaly.detail.current)
                          : formatDashboardCurrency(anomaly.detail.current, locale),
                      prior:
                        anomaly.kind === "close_rate_drop" || anomaly.kind === "ro_close_rate_drop"
                          ? fmtPct(anomaly.detail.prior)
                          : formatDashboardCurrency(anomaly.detail.prior, locale),
                    }),
                  ]}
                  actions={[{ label: t("viewDetailRows"), href: "/reports/deferred-services" }]}
                />
              ))}
            </section>
          ) : null}

          <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
            <div className="mb-3 flex flex-wrap gap-2">
              <TabButton label={t("tabAllServices")} active={activeTab === "all"} onClick={() => setActiveTab("all")} />
              <TabButton label={t("tabByServiceType")} active={activeTab === "serviceType"} onClick={() => setActiveTab("serviceType")} />
              <TabButton label={t("tabByAdvisor")} active={activeTab === "advisor"} onClick={() => setActiveTab("advisor")} />
            </div>

            {showEmpty ? <p className="text-sm text-gray-500 dark:text-gray-400">{t("empty")}</p> : null}

            {!showEmpty && activeTab === "all" ? (
              <AllServicesTable
                rows={sortedRows}
                sort={detailSort}
                onSort={(field) => setDetailSort(nextSort(detailSort, field))}
                t={t}
                fmt$={fmt$}
              />
            ) : null}
            {!showEmpty && activeTab === "serviceType" ? (
              <CloseRatioTable
                rows={sortedServiceRows}
                sort={serviceSort}
                onSort={(field) => setServiceSort(nextSort(serviceSort, field))}
                titleLabel={t("colService")}
                t={t}
                fmt$={fmt$}
                onDrillDown={(service) => {
                  setFilter("service", service);
                  setActiveTab("all");
                }}
              />
            ) : null}
            {!showEmpty && activeTab === "advisor" ? (
              <CloseRatioTable
                rows={sortedAdvisorRows}
                sort={advisorSort}
                onSort={(field) => setAdvisorSort(nextSort(advisorSort, field))}
                titleLabel={filterT("serviceWriter")}
                t={t}
                fmt$={fmt$}
                onDrillDown={(writer) => {
                  setFilter("writer", writer);
                  setActiveTab("all");
                }}
              />
            ) : null}
          </section>
        </div>
      )}
    </div>
  );
};

const MetricCard = (props: ComponentProps<typeof KpiMetric>) => <KpiMetric {...props} />;

const TabButton = ({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
      active
        ? "bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-200"
        : "bg-slate-100 text-gray-600 hover:bg-slate-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
    }`}
  >
    {label}
  </button>
);

const AllServicesTable = ({
  rows,
  sort,
  onSort,
  t,
  fmt$,
}: {
  rows: DeferredServiceRow[];
  sort: SortState;
  onSort: (field: string) => void;
  t: (key: string, values?: Record<string, string | number>) => string;
  fmt$: (value: number | undefined) => string;
}) => (
  <div className="overflow-x-auto">
    <table className="w-full min-w-[980px] text-sm">
      <thead className="sticky top-0 bg-white dark:bg-gray-900">
        <tr>
          <SortableTh label={t("colService")} field="serviceTitle" currentField={sort.field} currentOrder={sort.order} onSort={onSort} sortAscLabel={t("sortAsc")} sortDescLabel={t("sortDesc")} />
          <SortableTh label={t("colRo")} field="roCode" currentField={sort.field} currentOrder={sort.order} onSort={onSort} sortAscLabel={t("sortAsc")} sortDescLabel={t("sortDesc")} />
          <SortableTh label={t("status")} field="serviceStatus" currentField={sort.field} currentOrder={sort.order} onSort={onSort} sortAscLabel={t("sortAsc")} sortDescLabel={t("sortDesc")} />
          <SortableTh label={t("colCategory")} field="category" currentField={sort.field} currentOrder={sort.order} onSort={onSort} sortAscLabel={t("sortAsc")} sortDescLabel={t("sortDesc")} />
          <SortableTh label={t("colAmount")} field="serviceTotal" currentField={sort.field} currentOrder={sort.order} onSort={onSort} sortAscLabel={t("sortAsc")} sortDescLabel={t("sortDesc")} className="border-b border-gray-200 px-2 py-2 text-right text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400" />
          <SortableTh label={t("colWriter")} field="serviceWriter" currentField={sort.field} currentOrder={sort.order} onSort={onSort} sortAscLabel={t("sortAsc")} sortDescLabel={t("sortDesc")} />
          <SortableTh label={t("colDate")} field="deferredDate" currentField={sort.field} currentOrder={sort.order} onSort={onSort} sortAscLabel={t("sortAsc")} sortDescLabel={t("sortDesc")} />
          <SortableTh label={t("colAge")} field="deferredAgeDays" currentField={sort.field} currentOrder={sort.order} onSort={onSort} sortAscLabel={t("sortAsc")} sortDescLabel={t("sortDesc")} className="border-b border-gray-200 px-2 py-2 text-right text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400" />
        </tr>
      </thead>
      <tbody>
        {rows.map((row, idx) => (
          <tr key={`${row.orderId}-${row.serviceId}-${idx}`} className={idx % 2 === 0 ? "bg-slate-50/40 dark:bg-gray-800/30" : ""}>
            <td className="px-2 py-2">{row.serviceTitle}</td>
            <td className="px-2 py-2">
              <Link href={row.roCode ? `/repair-orders?search=${encodeURIComponent(row.roCode)}` : "/repair-orders"} className="font-mono text-teal-700 underline-offset-2 hover:underline dark:text-teal-400">
                {row.roCode}
              </Link>
            </td>
            <td className="px-2 py-2">
              <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${row.serviceStatus === "declined" ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300" : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"}`}>
                {t(`status${row.serviceStatus}`)}
              </span>
            </td>
            <td className="px-2 py-2">{row.category}</td>
            <td className="px-2 py-2 text-right font-mono">{fmt$(row.serviceTotal)}</td>
            <td className="px-2 py-2">{row.serviceWriter}</td>
            <td className="px-2 py-2 font-mono">{row.deferredDate || "—"}</td>
            <td className="px-2 py-2 text-right font-mono">{row.deferredAgeDays}</td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr className="border-t border-gray-200 dark:border-gray-700">
          <td className="px-2 py-2 text-xs font-semibold text-gray-600 dark:text-gray-300" colSpan={4}>{t("totals")}</td>
          <td className="px-2 py-2 text-right font-mono font-semibold">{fmt$(rows.reduce((sum, row) => sum + row.serviceTotal, 0))}</td>
          <td className="px-2 py-2 text-xs text-gray-600 dark:text-gray-300" colSpan={3}>{t("serviceCount", { count: rows.length })}</td>
        </tr>
      </tfoot>
    </table>
  </div>
);

const CloseRatioTable = ({
  rows,
  sort,
  onSort,
  titleLabel,
  t,
  fmt$,
  onDrillDown,
}: {
  rows: ServiceCloseRatioRow[];
  sort: SortState;
  onSort: (field: string) => void;
  titleLabel: string;
  t: (key: string, values?: Record<string, string | number>) => string;
  fmt$: (value: number | undefined) => string;
  onDrillDown: (value: string) => void;
}) => (
  <div className="overflow-x-auto">
    <table className="w-full min-w-[860px] text-sm">
      <thead>
        <tr>
          <SortableTh label={titleLabel} field="serviceTitle" currentField={sort.field} currentOrder={sort.order} onSort={onSort} sortAscLabel={t("sortAsc")} sortDescLabel={t("sortDesc")} />
          <SortableTh label={t("colApproved")} field="approvedCount" currentField={sort.field} currentOrder={sort.order} onSort={onSort} sortAscLabel={t("sortAsc")} sortDescLabel={t("sortDesc")} />
          <SortableTh label={t("colDeferred")} field="deferredCount" currentField={sort.field} currentOrder={sort.order} onSort={onSort} sortAscLabel={t("sortAsc")} sortDescLabel={t("sortDesc")} />
          <SortableTh label={t("colDeclined")} field="declinedCount" currentField={sort.field} currentOrder={sort.order} onSort={onSort} sortAscLabel={t("sortAsc")} sortDescLabel={t("sortDesc")} />
          <SortableTh label={t("closeRate")} field="serviceCloseRatio" currentField={sort.field} currentOrder={sort.order} onSort={onSort} sortAscLabel={t("sortAsc")} sortDescLabel={t("sortDesc")} className="border-b border-gray-200 px-2 py-2 text-right text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400" />
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.key} className="border-b border-gray-100 dark:border-gray-800">
            <td className="px-2 py-2">
              <button type="button" onClick={() => onDrillDown(row.serviceTitle)} className="font-medium text-teal-700 underline-offset-2 hover:underline dark:text-teal-400">
                {row.serviceTitle}
              </button>
            </td>
            <td className="px-2 py-2 font-mono">{row.approvedCount} ({fmt$(row.approvedValue)})</td>
            <td className="px-2 py-2 font-mono">{row.deferredCount} ({fmt$(row.deferredValue)})</td>
            <td className="px-2 py-2 font-mono">{row.declinedCount} ({fmt$(row.declinedValue)})</td>
            <td className={`px-2 py-2 text-right font-mono ${row.serviceCloseRatio < 60 ? "bg-red-50 dark:bg-red-900/20" : row.serviceCloseRatio < 80 ? "bg-amber-50 dark:bg-amber-900/20" : "bg-emerald-50 dark:bg-emerald-900/20"}`}>
              {Math.round(row.serviceCloseRatio * 10) / 10}%
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

function percentDelta(current: number | undefined, prior: number | undefined): string | null {
  if (current == null || prior == null || prior === 0) return null;
  const pctValue = ((current - prior) / Math.abs(prior)) * 100;
  const rounded = Math.round(pctValue * 10) / 10;
  return `${rounded > 0 ? "+" : ""}${rounded}%`;
}

function statusFromDelta(current: number | undefined, prior: number | undefined, positiveIsGood: boolean): KpiMetricStatus {
  if (current == null || prior == null || prior === 0) return "caution";
  const delta = ((current - prior) / Math.abs(prior)) * 100;
  if (positiveIsGood) {
    if (delta >= 0) return "good";
    if (delta <= -10) return "problem";
    return "caution";
  }
  if (delta <= 0) return "good";
  if (delta >= 10) return "problem";
  return "caution";
}

function nextSort(current: SortState, field: string): SortState {
  if (current.field === field) return { field, order: current.order === 1 ? -1 : 1 };
  return { field, order: 1 };
}

function sortDetailRows(a: DeferredServiceRow, b: DeferredServiceRow, sort: SortState): number {
  const left = a[sort.field as keyof DeferredServiceRow];
  const right = b[sort.field as keyof DeferredServiceRow];
  if (typeof left === "number" && typeof right === "number") return (left - right) * sort.order;
  return String(left ?? "").localeCompare(String(right ?? "")) * sort.order;
}

function sortCloseRatioRows(a: ServiceCloseRatioRow, b: ServiceCloseRatioRow, sort: SortState): number {
  const left = a[sort.field as keyof ServiceCloseRatioRow];
  const right = b[sort.field as keyof ServiceCloseRatioRow];
  if (typeof left === "number" && typeof right === "number") return (left - right) * sort.order;
  return String(left ?? "").localeCompare(String(right ?? "")) * sort.order;
}

function applyCloseRatioFilters(rows: ServiceCloseRatioRow[], filters: DeferredFilters): ServiceCloseRatioRow[] {
  return rows.filter((row) => {
    if (filters.writer && row.serviceWriter !== filters.writer && row.serviceTitle !== filters.writer) return false;
    if (filters.service && row.serviceTitle !== filters.service) return false;
    return true;
  });
}

function buildCsv(
  activeTab: TabId,
  detailRows: DeferredServiceRow[],
  serviceRows: ServiceCloseRatioRow[],
  advisorRows: ServiceCloseRatioRow[]
): string {
  if (activeTab === "all") {
    return rowsToCsv(
      ["serviceTitle", "roCode", "status", "category", "serviceTotal", "serviceWriter", "deferredDate", "deferredAgeDays"],
      detailRows.map((row) => ({
        serviceTitle: row.serviceTitle,
        roCode: row.roCode,
        status: row.serviceStatus,
        category: row.category,
        serviceTotal: String(row.serviceTotal),
        serviceWriter: row.serviceWriter,
        deferredDate: row.deferredDate,
        deferredAgeDays: String(row.deferredAgeDays),
      }))
    );
  }
  const rows = activeTab === "serviceType" ? serviceRows : advisorRows;
  return rowsToCsv(
    ["title", "approvedCount", "approvedValue", "deferredCount", "deferredValue", "declinedCount", "declinedValue", "closeRate"],
    rows.map((row) => ({
      title: row.serviceTitle,
      approvedCount: String(row.approvedCount),
      approvedValue: String(row.approvedValue),
      deferredCount: String(row.deferredCount),
      deferredValue: String(row.deferredValue),
      declinedCount: String(row.declinedCount),
      declinedValue: String(row.declinedValue),
      closeRate: String(row.serviceCloseRatio),
    }))
  );
}
