"use client";



import { Button } from "@/shared/components/ui/button";
import { BarChart } from "@tremor/react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import { ScrollableTable } from "@/shared/components/ui/scrollable-table";

import {
  useSupplierAging,
  type SupplierAgingScope,
} from "@/features/accounts-payable/hooks/use-supplier-aging";
import { formatApCurrency } from "@/features/accounts-payable/lib/formatters";
import { buildCsv, downloadCsvFile } from "@/features/accounts-payable/lib/csv-export";

import { ApPagination } from "./ap-pagination";
import { ApSortableTh } from "./ap-sortable-th";
import { ReportingKpiStrip } from "./reporting-kpi-strip";

interface SupplierAgingPanelProps {
  selectedCompanyId: string | null;
  selectedShopId: string | null;
  locationLoading: boolean;
}

function AgingSkeleton() {
  return (
    <div className="animate-pulse space-y-4" aria-hidden>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-20 rounded-lg bg-gray-200 dark:bg-gray-800" />
        ))}
      </div>
      <div className="h-96 rounded-lg bg-gray-200 dark:bg-gray-800" />
      <div className="h-48 rounded-lg bg-gray-200 dark:bg-gray-800" />
    </div>
  );
}

export const SupplierAgingPanel = ({
  selectedCompanyId,
  selectedShopId,
  locationLoading,
}: SupplierAgingPanelProps) => {
  const t = useTranslations("accountsPayable");
  const locale = useLocale();
  const hook = useSupplierAging(selectedCompanyId, selectedShopId, locationLoading);
  const [exportBusy, setExportBusy] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const bNotDue = t("reportingAgingBucketNotDue");
  const b030 = t("reportingAgingBucket0To30");
  const b3160 = t("reportingAgingBucket31To60");
  const b60 = t("reportingAgingBucket60Plus");

  const chartData = hook.topSuppliersForChart.map((r) => ({
    name: r.supplier,
    [bNotDue]: r.notDue,
    [b030]: r.firstMonth,
    [b3160]: r.secondMonth,
    [b60]: r.MoreThanTwoMonths,
  }));

  const agg = hook.aggregate;
  const poi = (n?: number) =>
    typeof n === "number" ? t("reportingKpiPoCountSub", { count: n }) : undefined;

  const kpiItems =
    agg != null
      ? [
          {
            id: "total",
            label: t("reportingKpiOutstandingTotal"),
            value: formatApCurrency(agg.total, locale),
          },
          {
            id: "notDue",
            label: bNotDue,
            value: formatApCurrency(agg.totalNotDue, locale),
            subLabel: poi(agg.totalNotDuePo),
          },
          {
            id: "m0",
            label: b030,
            value: formatApCurrency(agg.totalFirstMonth, locale),
            subLabel: poi(agg.totalfirstMonthPo),
          },
          {
            id: "m1",
            label: b3160,
            value: formatApCurrency(agg.totalSecondMonth, locale),
            subLabel: poi(agg.totalSecondMonthPo),
          },
          {
            id: "m2",
            label: b60,
            value: formatApCurrency(agg.totalMoreThanTwoMonths, locale),
            subLabel: poi(agg.totalMoreThanTwoMonthsPo),
          },
          {
            id: "pos",
            label: t("reportingKpiUnpaidPos"),
            value:
              typeof agg.totalPos === "number"
                ? String(agg.totalPos)
                : "—",
          },
        ]
      : [];

  const valueFormatter = (v: number) => formatApCurrency(v, locale);

  function handleExportCsv() {
    setExportError(null);
    setExportBusy(true);
    try {
      const rows = hook.allFilteredRecords;
      if (rows.length === 0) {
        setExportError(t("reportingExportEmpty"));
        return;
      }
      const amt = t("reportingExportAmountHeader");
      const po = t("reportingExportPoCountHeader");
      const headers = [
        t("reportingColSupplier"),
        t("colSupplierType"),
        `${bNotDue} (${amt})`,
        `${bNotDue} (${po})`,
        `${b030} (${amt})`,
        `${b030} (${po})`,
        `${b3160} (${amt})`,
        `${b3160} (${po})`,
        `${b60} (${amt})`,
        `${b60} (${po})`,
        t("reportingColTotalOutstanding"),
        t("reportingColUnpaidPos"),
        t("reportingColPaidPos"),
        t("reportingColDiscounts"),
      ];
      const dataRows = rows.map((r) => [
        r.supplier,
        r.type,
        String(r.notDue),
        String(r.notDuePos),
        String(r.firstMonth),
        String(r.firstMonthPos),
        String(r.secondMonth),
        String(r.secondMonthPos),
        String(r.MoreThanTwoMonths),
        String(r.MoreThanTwoMonthsPos),
        String(r.total),
        String(r.unpaidPos),
        String(r.paidPos),
        "",
      ]);
      const csv = buildCsv(headers, dataRows);
      const stamp = new Date().toISOString().slice(0, 10);
      downloadCsvFile(csv, `supplier-aging-${stamp}.csv`);
    } catch {
      setExportError(t("reportingExportError"));
    } finally {
      setExportBusy(false);
    }
  }

  const showInitialSkeleton =
    hook.ready && hook.loading && hook.records.length === 0 && hook.error == null;

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-900 md:p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
          <div className="flex min-w-[200px] flex-col gap-1">
            <label htmlFor="ap-aging-scope" className="text-xs font-medium text-gray-600 dark:text-gray-400">
              {t("reportingAgingScope")}
            </label>
            <select
              id="ap-aging-scope"
              value={hook.scope}
              onChange={(e) => hook.setScope(e.target.value as SupplierAgingScope)}
              disabled={!hook.ready || hook.loading}
              className="rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
            >
              <option value="partsInternal">{t("reportingAgingScopeParts")}</option>
              <option value="sublet">{t("reportingAgingScopeSublet")}</option>
              <option value="all">{t("filterAll")}</option>
            </select>
          </div>
          <div className="flex min-w-[200px] flex-1 flex-col gap-1 sm:max-w-md">
            <label htmlFor="ap-aging-search" className="text-xs font-medium text-gray-600 dark:text-gray-400">
              {t("searchLabel")}
            </label>
            <input
              id="ap-aging-search"
              type="search"
              value={hook.search}
              onChange={(e) => hook.setSearch(e.target.value)}
              placeholder={t("searchPlaceholder")}
              disabled={!hook.ready || hook.loading}
              className="rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
            />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-transparent">.</span>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={!hook.ready || hook.loading || exportBusy}
              title={t("reportingExportTooltip")}
              className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-900 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100 dark:hover:bg-gray-800"
            >
              {exportBusy ? t("reportingExportRunning") : t("reportingExportCsv")}
            </button>
          </div>
        </div>
      </div>

      {exportError ? (
        <p className="text-sm text-amber-800 dark:text-amber-200" role="status">
          {exportError}
        </p>
      ) : null}

      {hook.error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          <p>{hook.error}</p>
          <p className="mt-2 text-xs opacity-90">{t("reportingErrorHint")}</p>
          <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void hook.refetch()}>{t("retryLoad")}</Button>
        </div>
      ) : null}

      {!hook.ready ? null : showInitialSkeleton ? (
        <AgingSkeleton />
      ) : (
        <>
          {hook.mayBeTruncated ? (
            <p className="text-xs text-amber-800 dark:text-amber-200">
              {t("reportingTruncatedBanner", { max: hook.FETCH_LIMIT })}
            </p>
          ) : null}
          <ReportingKpiStrip items={kpiItems} />
          <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900 md:p-6">
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
              {t("reportingAgingTitle")}
            </h3>
            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{t("reportingAgingChartHint")}</p>
            {chartData.length === 0 && !hook.loading ? (
              <div className="mt-4 space-y-2">
                <p className="text-sm text-gray-500 dark:text-gray-400">{t("noResults")}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{t("reportingEmptyHint")}</p>
              </div>
            ) : (
              <div className={hook.loading ? "mt-4 opacity-60" : "mt-4"}>
                <BarChart
                  data={chartData}
                  index="name"
                  categories={[bNotDue, b030, b3160, b60]}
                  colors={["emerald", "blue", "amber", "rose"]}
                  stack
                  layout="vertical"
                  valueFormatter={valueFormatter}
                  yAxisWidth={200}
                  className="h-[28rem] text-xs"
                  showAnimation
                />
              </div>
            )}
          </div>

          {!hook.loading && hook.totalFilteredCount === 0 ? (
            <div className="space-y-2 rounded-lg border border-gray-200 bg-white py-12 text-center dark:border-gray-700 dark:bg-gray-900">
              <p className="text-sm text-gray-500 dark:text-gray-400">{t("noResults")}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{t("reportingEmptyHint")}</p>
            </div>
          ) : (
            <>
              <ScrollableTable loading={hook.loading}>
                <table className="min-w-full border-collapse text-sm">
                  <thead className="sticky top-0 z-10">
                    <tr className="bg-slate-50 dark:bg-gray-800/80">
                      <ApSortableTh
                        label={t("reportingColSupplier")}
                        field="supplier"
                        currentField={hook.sortField}
                        currentOrder={hook.sortOrder}
                        onSort={hook.handleSort}
                        sortAscLabel={t("sortAsc")}
                        sortDescLabel={t("sortDesc")}
                      />
                      <ApSortableTh
                        label={t("colSupplierType")}
                        field="type"
                        currentField={hook.sortField}
                        currentOrder={hook.sortOrder}
                        onSort={hook.handleSort}
                        sortAscLabel={t("sortAsc")}
                        sortDescLabel={t("sortDesc")}
                      />
                      <ApSortableTh
                        label={bNotDue}
                        field="notDue"
                        currentField={hook.sortField}
                        currentOrder={hook.sortOrder}
                        onSort={hook.handleSort}
                        sortAscLabel={t("sortAsc")}
                        sortDescLabel={t("sortDesc")}
                      />
                      <ApSortableTh
                        label={b030}
                        field="firstMonth"
                        currentField={hook.sortField}
                        currentOrder={hook.sortOrder}
                        onSort={hook.handleSort}
                        sortAscLabel={t("sortAsc")}
                        sortDescLabel={t("sortDesc")}
                      />
                      <ApSortableTh
                        label={b3160}
                        field="secondMonth"
                        currentField={hook.sortField}
                        currentOrder={hook.sortOrder}
                        onSort={hook.handleSort}
                        sortAscLabel={t("sortAsc")}
                        sortDescLabel={t("sortDesc")}
                      />
                      <ApSortableTh
                        label={b60}
                        field="MoreThanTwoMonths"
                        currentField={hook.sortField}
                        currentOrder={hook.sortOrder}
                        onSort={hook.handleSort}
                        sortAscLabel={t("sortAsc")}
                        sortDescLabel={t("sortDesc")}
                      />
                      <ApSortableTh
                        label={t("reportingColTotalOutstanding")}
                        field="total"
                        currentField={hook.sortField}
                        currentOrder={hook.sortOrder}
                        onSort={hook.handleSort}
                        sortAscLabel={t("sortAsc")}
                        sortDescLabel={t("sortDesc")}
                      />
                      <ApSortableTh
                        label={t("reportingColUnpaidPos")}
                        field="unpaidPos"
                        currentField={hook.sortField}
                        currentOrder={hook.sortOrder}
                        onSort={hook.handleSort}
                        sortAscLabel={t("sortAsc")}
                        sortDescLabel={t("sortDesc")}
                      />
                      <ApSortableTh
                        label={t("reportingColPaidPos")}
                        field="paidPos"
                        currentField={hook.sortField}
                        currentOrder={hook.sortOrder}
                        onSort={hook.handleSort}
                        sortAscLabel={t("sortAsc")}
                        sortDescLabel={t("sortDesc")}
                      />
                      <th
                        scope="col"
                        title={t("reportingDiscountHint")}
                        className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400"
                      >
                        {t("reportingColDiscounts")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {hook.records.map((row) => (
                      <tr
                        key={row._id}
                        className="border-b border-gray-100 dark:border-gray-800"
                      >
                        <td className="px-2 py-1.5 text-gray-900 dark:text-gray-100">
                          <Link
                            href={`/accounts-payable?tab=purchaseOrders&supplier=${encodeURIComponent(row.supplier)}`}
                            className="font-medium text-teal-700 underline-offset-2 hover:underline dark:text-teal-400"
                            title={t("reportingSupplierLinkPurchaseOrders")}
                          >
                            {row.supplier}
                          </Link>
                        </td>
                        <td className="px-2 py-1.5 text-gray-600 dark:text-gray-400">
                          {row.type}
                        </td>
                        <td className="px-2 py-1.5 font-mono text-gray-900 dark:text-gray-100">
                          <div>{formatApCurrency(row.notDue, locale)}</div>
                          <div className="text-xs font-normal text-gray-500 dark:text-gray-400">
                            {t("reportingPoCountLabel", { count: row.notDuePos })}
                          </div>
                        </td>
                        <td className="px-2 py-1.5 font-mono text-gray-900 dark:text-gray-100">
                          <div>{formatApCurrency(row.firstMonth, locale)}</div>
                          <div className="text-xs font-normal text-gray-500 dark:text-gray-400">
                            {t("reportingPoCountLabel", { count: row.firstMonthPos })}
                          </div>
                        </td>
                        <td className="px-2 py-1.5 font-mono text-gray-900 dark:text-gray-100">
                          <div>{formatApCurrency(row.secondMonth, locale)}</div>
                          <div className="text-xs font-normal text-gray-500 dark:text-gray-400">
                            {t("reportingPoCountLabel", { count: row.secondMonthPos })}
                          </div>
                        </td>
                        <td className="px-2 py-1.5 font-mono text-gray-900 dark:text-gray-100">
                          <div>{formatApCurrency(row.MoreThanTwoMonths, locale)}</div>
                          <div className="text-xs font-normal text-gray-500 dark:text-gray-400">
                            {t("reportingPoCountLabel", {
                              count: row.MoreThanTwoMonthsPos,
                            })}
                          </div>
                        </td>
                        <td className="px-2 py-1.5 font-mono font-medium text-gray-900 dark:text-gray-100">
                          {formatApCurrency(row.total, locale)}
                        </td>
                        <td className="px-2 py-1.5 font-mono text-gray-900 dark:text-gray-100">
                          {row.unpaidPos}
                        </td>
                        <td className="px-2 py-1.5 font-mono text-gray-900 dark:text-gray-100">
                          {row.paidPos}
                        </td>
                        <td
                          className="px-2 py-1.5 font-mono text-gray-500 dark:text-gray-400"
                          title={t("reportingDiscountHint")}
                        >
                          —
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </ScrollableTable>
              <div className="mt-4">
                <ApPagination
                  page={hook.page}
                  pageSize={hook.PAGE_SIZE}
                  totalCount={hook.totalFilteredCount}
                  onPageChange={hook.setPage}
                  disabled={hook.loading}
                />
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};
