"use client";



import { Button } from "@/shared/components/ui/button";
import { BarChart } from "@tremor/react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import { ScrollableTable } from "@/shared/components/ui/scrollable-table";

import {
  useSupplierSpending,
  type SupplierInventoryStockFilter,
  type SupplierSpendingTypeFilter,
} from "@/features/accounts-payable/hooks/use-supplier-spending";
import { buildCsv, downloadCsvFile } from "@/features/accounts-payable/lib/csv-export";
import { formatApCurrency } from "@/features/accounts-payable/lib/formatters";

import { ApPagination } from "./ap-pagination";
import { ApSortableTh } from "./ap-sortable-th";
import { ReportingDateRange } from "./reporting-date-range";
import { ReportingKpiStrip } from "./reporting-kpi-strip";

interface SupplierSpendingPanelProps {
  selectedCompanyId: string | null;
  selectedShopId: string | null;
  locationLoading: boolean;
}

const PAYMENT_TERM_VALUES = [
  "",
  "Net 7",
  "Net 15",
  "Net 30",
  "Net 45",
  "Net 60",
  "Net 90",
  "Due on receipt",
  "COD",
] as const;

function ReportingSpendingSkeleton() {
  return (
    <div className="animate-pulse space-y-4" aria-hidden>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-20 rounded-lg bg-gray-200 dark:bg-gray-800"
          />
        ))}
      </div>
      <div className="h-80 rounded-lg bg-gray-200 dark:bg-gray-800" />
      <div className="h-48 rounded-lg bg-gray-200 dark:bg-gray-800" />
    </div>
  );
}

export const SupplierSpendingPanel = ({
  selectedCompanyId,
  selectedShopId,
  locationLoading,
}: SupplierSpendingPanelProps) => {
  const t = useTranslations("accountsPayable");
  const locale = useLocale();
  const hook = useSupplierSpending(selectedCompanyId, selectedShopId, locationLoading);
  const [exportBusy, setExportBusy] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const agg = hook.aggregate;
  const spendCategoryKey = t("reportingSpendChartCategory");

  const chartData = hook.topForChart.map((row) => ({
    name: row.name,
    [spendCategoryKey]: row.netSpend,
  }));

  const kpiItems =
    agg != null
      ? [
          {
            id: "net",
            label: t("reportingKpiNetSpend"),
            value: formatApCurrency(agg.netValue, locale),
          },
          {
            id: "gross",
            label: t("reportingKpiGrossValue"),
            value: formatApCurrency(agg.itemValue, locale),
          },
          {
            id: "returns",
            label: t("reportingKpiReturns"),
            value: formatApCurrency(agg.itemReturn, locale),
          },
          {
            id: "cores",
            label: t("reportingKpiCores"),
            value: formatApCurrency(agg.itemCore, locale),
          },
          {
            id: "tax",
            label: t("reportingKpiTax"),
            value: formatApCurrency(agg.itemTax, locale),
          },
        ]
      : [];

  const valueFormatter = (v: number) => formatApCurrency(v, locale);

  async function handleExportCsv() {
    setExportError(null);
    setExportBusy(true);
    try {
      const rows = await hook.fetchExportRows();
      if (rows.length === 0) {
        setExportError(t("reportingExportEmpty"));
        return;
      }
      const headers = [
        t("reportingColSupplier"),
        t("colSupplierType"),
        t("reportingColItemSource"),
        t("reportingColSupplierStatus"),
        t("reportingColGross"),
        t("reportingColReturns"),
        t("reportingColCores"),
        t("reportingColTax"),
        t("reportingColNet"),
      ];
      const dataRows = rows.map((r) => [
        r.supplierName,
        r.supplierType,
        r.supplierSource ?? "",
        r.supplierStatus === true ? t("yes") : r.supplierStatus === false ? t("no") : "",
        String(r.itemValue),
        String(r.itemReturn),
        String(r.itemCore),
        String(r.itemTax),
        String(r.netValue),
      ]);
      const csv = buildCsv(headers, dataRows);
      const stamp = new Date().toISOString().slice(0, 10);
      downloadCsvFile(csv, `supplier-spending-${stamp}.csv`);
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
        <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-end lg:justify-between">
          <ReportingDateRange
            startDate={hook.startDate}
            endDate={hook.endDate}
            onStartChange={hook.setStartDate}
            onEndChange={hook.setEndDate}
            startLabel={t("reportingDateStart")}
            endLabel={t("reportingDateEnd")}
            disabled={!hook.ready || hook.loading}
          />
          <div className="flex min-w-[160px] flex-col gap-1">
            <label htmlFor="ap-spend-type" className="text-xs font-medium text-gray-600 dark:text-gray-400">
              {t("reportingSupplierType")}
            </label>
            <select
              id="ap-spend-type"
              value={hook.supplierTypeFilter}
              onChange={(e) =>
                hook.setSupplierTypeFilter(e.target.value as SupplierSpendingTypeFilter)
              }
              disabled={!hook.ready || hook.loading}
              className="rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
            >
              <option value="all">{t("filterAll")}</option>
              <option value="internal">{t("reportingTypeInternal")}</option>
              <option value="online">{t("reportingTypeOnline")}</option>
            </select>
          </div>
          <div className="flex min-w-[160px] flex-col gap-1">
            <label htmlFor="ap-spend-terms" className="text-xs font-medium text-gray-600 dark:text-gray-400">
              {t("reportingPaymentTerms")}
            </label>
            <select
              id="ap-spend-terms"
              value={hook.paymentTerm}
              onChange={(e) => hook.setPaymentTerm(e.target.value)}
              disabled={!hook.ready || hook.loading}
              className="rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
            >
              <option value="">{t("reportingPaymentTermsAny")}</option>
              {PAYMENT_TERM_VALUES.filter((v) => v !== "").map((v) => (
                <option key={v} value={v}>
                  {v === "Net 7"
                    ? t("reportingTermNet7")
                    : v === "Net 15"
                      ? t("reportingTermNet15")
                      : v === "Net 30"
                        ? t("reportingTermNet30")
                        : v === "Net 45"
                          ? t("reportingTermNet45")
                          : v === "Net 60"
                            ? t("reportingTermNet60")
                            : v === "Net 90"
                              ? t("reportingTermNet90")
                              : v === "Due on receipt"
                                ? t("reportingTermDueOnReceipt")
                                : t("reportingTermCOD")}
                </option>
              ))}
            </select>
          </div>
          <div className="flex min-w-[160px] flex-col gap-1">
            <label htmlFor="ap-spend-order-st" className="text-xs font-medium text-gray-600 dark:text-gray-400">
              {t("reportingOrderingStatus")}
            </label>
            <select
              id="ap-spend-order-st"
              value={hook.orderingStatus}
              onChange={(e) => hook.setOrderingStatus(e.target.value)}
              disabled={!hook.ready || hook.loading}
              className="rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
            >
              <option value="">{t("reportingOrderingAny")}</option>
              <option value="Unordered">{t("reportingOrderingUnordered")}</option>
              <option value="Ordered">{t("reportingOrderingOrdered")}</option>
              <option value="Delivered">{t("reportingOrderingDelivered")}</option>
            </select>
          </div>
          <div className="flex min-w-[180px] flex-col gap-1">
            <label htmlFor="ap-spend-stock" className="text-xs font-medium text-gray-600 dark:text-gray-400">
              {t("reportingStockFilter")}
            </label>
            <select
              id="ap-spend-stock"
              value={hook.inventoryStockFilter}
              onChange={(e) =>
                hook.setInventoryStockFilter(e.target.value as SupplierInventoryStockFilter)
              }
              disabled={!hook.ready || hook.loading}
              className="rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
            >
              <option value="all">{t("reportingStockAll")}</option>
              <option value="inventory">{t("reportingStockInventory")}</option>
              <option value="nonInventory">{t("reportingStockNonInventory")}</option>
            </select>
            {hook.inventoryStockFilter !== "all" ? (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {t("reportingStockFilterHint", { max: hook.SPENDING_WIDE_FETCH_LIMIT })}
              </p>
            ) : null}
          </div>
          <div className="flex min-w-[200px] flex-1 flex-col gap-1 lg:max-w-sm">
            <label htmlFor="ap-spend-search" className="text-xs font-medium text-gray-600 dark:text-gray-400">
              {t("searchLabel")}
            </label>
            <input
              id="ap-spend-search"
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
              onClick={() => void handleExportCsv()}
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
        <ReportingSpendingSkeleton />
      ) : (
        <>
          <ReportingKpiStrip items={kpiItems} />
          <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900 md:p-6">
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
              {t("reportingSpendTitle")}
            </h3>
            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{t("reportingSpendChartHint")}</p>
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
                  categories={[spendCategoryKey]}
                  colors={["teal"]}
                  layout="vertical"
                  valueFormatter={valueFormatter}
                  yAxisWidth={200}
                  className="h-96 text-xs"
                  showAnimation
                />
              </div>
            )}
          </div>

          {!hook.loading && hook.records.length === 0 ? (
            <div className="space-y-2 rounded-lg border border-gray-200 bg-white py-12 text-center dark:border-gray-700 dark:bg-gray-900">
              <p className="text-sm text-gray-500 dark:text-gray-400">{t("noResults")}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{t("reportingEmptyHint")}</p>
            </div>
          ) : (
            <>
              {hook.useClientPaging ? (
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {t("reportingWideFetchBanner", { max: hook.SPENDING_WIDE_FETCH_LIMIT })}
                </p>
              ) : null}
              <ScrollableTable loading={hook.loading}>
                <table className="min-w-full border-collapse text-sm">
                  <thead className="sticky top-0 z-10">
                    <tr className="bg-slate-50 dark:bg-gray-800/80">
                      <ApSortableTh
                        label={t("reportingColSupplier")}
                        field="supplierName"
                        currentField={hook.sortField}
                        currentOrder={hook.sortOrder}
                        onSort={hook.handleSort}
                        sortAscLabel={t("sortAsc")}
                        sortDescLabel={t("sortDesc")}
                      />
                      <th
                        scope="col"
                        className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400"
                      >
                        {t("colSupplierType")}
                      </th>
                      <ApSortableTh
                        label={t("reportingColItemSource")}
                        field="supplierSource"
                        currentField={hook.sortField}
                        currentOrder={hook.sortOrder}
                        onSort={hook.handleSort}
                        sortAscLabel={t("sortAsc")}
                        sortDescLabel={t("sortDesc")}
                      />
                      <ApSortableTh
                        label={t("reportingColSupplierStatus")}
                        field="supplierStatus"
                        currentField={hook.sortField}
                        currentOrder={hook.sortOrder}
                        onSort={hook.handleSort}
                        sortAscLabel={t("sortAsc")}
                        sortDescLabel={t("sortDesc")}
                      />
                      <ApSortableTh
                        label={t("reportingColGross")}
                        field="itemValue"
                        currentField={hook.sortField}
                        currentOrder={hook.sortOrder}
                        onSort={hook.handleSort}
                        sortAscLabel={t("sortAsc")}
                        sortDescLabel={t("sortDesc")}
                      />
                      <ApSortableTh
                        label={t("reportingColReturns")}
                        field="itemReturn"
                        currentField={hook.sortField}
                        currentOrder={hook.sortOrder}
                        onSort={hook.handleSort}
                        sortAscLabel={t("sortAsc")}
                        sortDescLabel={t("sortDesc")}
                      />
                      <ApSortableTh
                        label={t("reportingColCores")}
                        field="itemCore"
                        currentField={hook.sortField}
                        currentOrder={hook.sortOrder}
                        onSort={hook.handleSort}
                        sortAscLabel={t("sortAsc")}
                        sortDescLabel={t("sortDesc")}
                      />
                      <ApSortableTh
                        label={t("reportingColTax")}
                        field="itemTax"
                        currentField={hook.sortField}
                        currentOrder={hook.sortOrder}
                        onSort={hook.handleSort}
                        sortAscLabel={t("sortAsc")}
                        sortDescLabel={t("sortDesc")}
                      />
                      <ApSortableTh
                        label={t("reportingColNet")}
                        field="netValue"
                        currentField={hook.sortField}
                        currentOrder={hook.sortOrder}
                        onSort={hook.handleSort}
                        sortAscLabel={t("sortAsc")}
                        sortDescLabel={t("sortDesc")}
                      />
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
                            href={`/accounts-payable?tab=purchaseOrders&supplier=${encodeURIComponent(row.supplierName)}`}
                            className="font-medium text-teal-700 underline-offset-2 hover:underline dark:text-teal-400"
                            title={t("reportingSupplierLinkPurchaseOrders")}
                          >
                            {row.supplierName}
                          </Link>
                        </td>
                        <td className="px-2 py-1.5 text-gray-600 dark:text-gray-400">
                          {row.supplierType}
                        </td>
                        <td className="px-2 py-1.5 text-gray-600 dark:text-gray-400">
                          {row.supplierSource ?? "—"}
                        </td>
                        <td className="px-2 py-1.5 text-gray-600 dark:text-gray-400">
                          {row.supplierStatus === true
                            ? t("yes")
                            : row.supplierStatus === false
                              ? t("no")
                              : "—"}
                        </td>
                        <td className="px-2 py-1.5 font-mono text-gray-900 dark:text-gray-100">
                          {formatApCurrency(row.itemValue, locale)}
                        </td>
                        <td className="px-2 py-1.5 font-mono text-gray-900 dark:text-gray-100">
                          {formatApCurrency(row.itemReturn, locale)}
                        </td>
                        <td className="px-2 py-1.5 font-mono text-gray-900 dark:text-gray-100">
                          {formatApCurrency(row.itemCore, locale)}
                        </td>
                        <td className="px-2 py-1.5 font-mono text-gray-900 dark:text-gray-100">
                          {formatApCurrency(row.itemTax, locale)}
                        </td>
                        <td className="px-2 py-1.5 font-mono font-medium text-gray-900 dark:text-gray-100">
                          {formatApCurrency(row.netValue, locale)}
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
                  totalCount={hook.totalCount}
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
