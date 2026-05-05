"use client";



import { Button } from "@/shared/components/ui/button";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import { formatDashboardCurrency } from "@/features/dashboard/lib/dashboard-formatters";
import { KpiMetric } from "@/shared/components/ui/kpi-metric";
import { KpiMetricSkeleton } from "@/shared/components/ui/kpi-metric";
import type { OrdersReportBody } from "../types/api-report-types";
import { FilterBar } from "@/shared/components/ui/filter-bar";
import { FilterChipGroup } from "@/shared/components/ui/filter-chip-group";
import { FilterInlinePanel } from "@/shared/components/ui/filter-inline-panel";
import { FilterSection } from "@/shared/components/ui/filter-section";
import { useUrlFilters, type UrlFilterFieldSchema } from "@/shared/hooks/use-url-filters";
import { toError } from "@/shared/lib/to-error";
import { useLocation } from "@/shared/providers/location-provider";

import { useOrdersAggregateReport, useOrdersReport } from "../hooks/use-orders-report";
import { generateHeadline } from "../lib/report-headline";
import { getPriorReportsRange } from "../lib/reports-period";
import { ReportHeadline } from "./report-headline";
import { useReportsRange } from "../hooks/use-reports-range";
import { ReportPageHeader } from "./report-page-header";

interface OrdersFilters {
  orderStatus: string[];
  isPaidFull: boolean;
  isUnpaid: boolean;
  isPaidPartial: boolean;
}

export const OrdersReportScreen = () => {
  const t = useTranslations("reports.orders");
  const filterT = useTranslations("reports.filters");
  const locale = useLocale();
  const { startIso, endIso, dateType } = useReportsRange();
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();
  const [filterOpen, setFilterOpen] = useState(false);

  const { filters, setFilter, toggleArrayItem, removeFilter, clearAll, activeCount, activePills } =
    useUrlFilters<OrdersFilters>([
      {
        key: "orderStatus",
        label: filterT("orderStatus"),
        type: "string[]",
        defaultValue: [],
        toPillValue: (value: string | string[] | boolean) =>
          Array.isArray(value) && value.length > 0 ? `${value.length}` : null,
      },
      { key: "isPaidFull", label: filterT("paidFull"), type: "boolean", defaultValue: false },
      { key: "isUnpaid", label: filterT("unpaid"), type: "boolean", defaultValue: false },
      { key: "isPaidPartial", label: filterT("paidPartial"), type: "boolean", defaultValue: false },
    ] as UrlFilterFieldSchema[]);

  const body = useMemo((): OrdersReportBody | null => {
    if (!selectedShopId) return null;
    return {
      startDate: startIso,
      endDate: endIso,
      skip: 0,
      limit: 50,
      sortField: "finalizeDate",
      sortOrder: -1,
      shopIds: [selectedShopId],
      dateType,
      orderStatus: filters.orderStatus.length > 0 ? filters.orderStatus : undefined,
      isPaidFull: filters.isPaidFull,
      isUnpaid: filters.isUnpaid,
      isPaidPartial: filters.isPaidPartial,
    };
  }, [dateType, endIso, filters, selectedShopId, startIso]);

  const aggQ = useOrdersAggregateReport(body, selectedCompanyId, selectedShopId, locationLoading);
  const listQ = useOrdersReport(body, selectedCompanyId, selectedShopId, locationLoading);
  const priorRange = useMemo(() => getPriorReportsRange(startIso, endIso), [endIso, startIso]);
  const priorBody = useMemo((): OrdersReportBody | null => {
    if (!body) return null;
    return {
      ...body,
      startDate: priorRange?.startDate ?? startIso,
      endDate: priorRange?.endDate ?? endIso,
    };
  }, [body, endIso, priorRange?.endDate, priorRange?.startDate, startIso]);
  const priorAggQ = useOrdersAggregateReport(
    priorBody,
    selectedCompanyId,
    selectedShopId,
    locationLoading
  );

  const fmt$ = (n: number | undefined) =>
    n == null || Number.isNaN(n) ? "—" : formatDashboardCurrency(n, locale);

  return (
    <div data-testid="orders-report-screen">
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
        <FilterSection title={filterT("orderStatus")} count={filters.orderStatus.length}>
          <FilterChipGroup
            items={[
              { id: "invoice", label: filterT("orderStatusInvoice") },
              { id: "estimate", label: filterT("orderStatusEstimate") },
            ]}
            selected={filters.orderStatus}
            onToggle={(id) => toggleArrayItem("orderStatus", id)}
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
          </FilterInlinePanel>
        }
      />

      {!selectedShopId ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("noShop")}</p>
      ) : (
        <>
          {aggQ.isLoading ? (
            <section className="mb-4 grid gap-3 sm:grid-cols-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <KpiMetricSkeleton key={idx} />
              ))}
            </section>
          ) : aggQ.error ? (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
              <p>{t("error", { message: toError(aggQ.error)?.message ?? "Unknown error" })}</p>
              <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void aggQ.refetch()}>{t("retry")}</Button>
            </div>
          ) : aggQ.data ? (
            <div className="mb-6 space-y-4">
              <ReportHeadline
                {...generateHeadline(
                  [
                    {
                      label: t("totalSales"),
                      current: aggQ.data.totalSales,
                      prior: priorAggQ.data?.totalSales,
                      formattedCurrent: fmt$(aggQ.data.totalSales),
                    },
                    {
                      label: t("avgOrderValue"),
                      current: aggQ.data.avgOrderValue,
                      prior: priorAggQ.data?.avgOrderValue,
                      formattedCurrent: fmt$(aggQ.data.avgOrderValue),
                      actionHint: "Review declined services for upsell opportunities.",
                    },
                  ],
                  t("headlineFallback")
                )}
              />
              <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
                <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("summaryHeading")}</h2>
                {aggQ.data.totalOrders != null ? (
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Based on {aggQ.data.totalOrders} orders
                  </p>
                ) : null}
                <dl className="mt-3 grid gap-3 sm:grid-cols-3">
                  <Metric
                    label={t("totalOrders")}
                    value={String(aggQ.data.totalOrders ?? "—")}
                    delta={pctDelta(aggQ.data.totalOrders, priorAggQ.data?.totalOrders)}
                    helpText={t("helpTotalOrders")}
                  />
                  <Metric
                    label={t("totalSales")}
                    value={fmt$(aggQ.data.totalSales)}
                    delta={pctDelta(aggQ.data.totalSales, priorAggQ.data?.totalSales)}
                    helpText={t("helpTotalSales")}
                  />
                  <Metric
                    label={t("avgOrderValue")}
                    value={fmt$(aggQ.data.avgOrderValue)}
                    delta={pctDelta(aggQ.data.avgOrderValue, priorAggQ.data?.avgOrderValue)}
                    helpText={t("helpAvgOrderValue")}
                  />
                </dl>
              </section>
            </div>
          ) : null}

          <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("listHeading")}</h2>
            {listQ.error ? (
              <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
                <p>{t("error", { message: toError(listQ.error)?.message ?? "Unknown error" })}</p>
                <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void listQ.refetch()}>{t("retry")}</Button>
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
                      <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colCode")}</th>
                      <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colCustomer")}</th>
                      <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colStatus")}</th>
                      <th className="py-2 pr-2 text-right font-medium text-gray-600 dark:text-gray-300">{t("colTotal")}</th>
                      <th className="py-2 font-medium text-gray-600 dark:text-gray-300">{t("colOpen")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {listQ.data.records.map((row, idx) => (
                      <tr key={row._id ?? idx} className="border-b border-gray-100 dark:border-gray-800">
                        <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{row.code ?? "—"}</td>
                        <td className="py-2 pr-2 text-gray-700 dark:text-gray-200">
                          {row.customer?.displayName ?? row.customer?.fullName ?? "—"}
                        </td>
                        <td className="py-2 pr-2 text-gray-700 dark:text-gray-200">{row.orderStatus ?? "—"}</td>
                        <td className="py-2 pr-2 text-right font-mono text-gray-900 dark:text-gray-100">
                          {fmt$(row.total?.grandTotal)}
                        </td>
                        <td className="py-2">
                          <Link
                            href={row.code ? `/repair-orders?search=${encodeURIComponent(row.code)}` : "/repair-orders"}
                            className="font-medium text-teal-700 underline-offset-2 hover:underline dark:text-teal-400"
                          >
                            {t("view")}
                          </Link>
                        </td>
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

