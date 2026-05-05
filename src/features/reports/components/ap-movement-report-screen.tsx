"use client";



import { Button } from "@/shared/components/ui/button";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import { formatDashboardCurrency } from "@/features/dashboard/lib/dashboard-formatters";
import { KpiMetric } from "@/shared/components/ui/kpi-metric";
import { KpiMetricSkeleton } from "@/shared/components/ui/kpi-metric";
import type { ApMovementBody, ApMovementListResponse, ApMovementRecord } from "../types/api-report-types";
import { FilterBar } from "@/shared/components/ui/filter-bar";
import { useUrlFilters, type UrlFilterFieldSchema } from "@/shared/hooks/use-url-filters";
import { toError } from "@/shared/lib/to-error";
import { useLocation } from "@/shared/providers/location-provider";

import { type ApMovementTab, useApMovementReport } from "../hooks/use-ap-movement-report";
import { useReportsRange } from "../hooks/use-reports-range";
import { ReportPageHeader } from "./report-page-header";

const TABS: { id: ApMovementTab; labelKey: string }[] = [
  { id: "stats", labelKey: "tabStats" },
  { id: "sales", labelKey: "tabSales" },
  { id: "purchases", labelKey: "tabPurchases" },
  { id: "returns", labelKey: "tabReturns" },
  { id: "adjustments", labelKey: "tabAdjustments" },
  { id: "stock-transfers", labelKey: "tabStockTransfers" },
];

interface ApMovementFilters {
  search: string;
}

export const ApMovementReportScreen = () => {
  const t = useTranslations("reports.apMovement");
  const filterT = useTranslations("reports.filters");
  const locale = useLocale();
  const { startIso, endIso } = useReportsRange();
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();
  const [activeTab, setActiveTab] = useState<ApMovementTab>("stats");
  const { filters, setFilter, clearAll } = useUrlFilters<ApMovementFilters>([
    { key: "search", label: filterT("search"), type: "string", defaultValue: "" },
  ] as UrlFilterFieldSchema[]);

  const body = useMemo((): ApMovementBody | null => {
    if (!selectedShopId) return null;
    return {
      startDate: startIso,
      endDate: endIso,
      skip: 0,
      limit: 50,
      sort: "",
      order: -1,
      search: filters.search,
      shopIds: [selectedShopId],
    };
  }, [endIso, filters.search, selectedShopId, startIso]);

  const { statsQ, salesQ, purchaseQ, returnQ, adjustmentQ, transferQ } = useApMovementReport({
    body,
    companyId: selectedCompanyId,
    shopId: selectedShopId,
    locationLoading,
    activeTab,
  });

  const listQueryMap = {
    sales: salesQ,
    purchases: purchaseQ,
    returns: returnQ,
    adjustments: adjustmentQ,
    "stock-transfers": transferQ,
  } as const;

  const fmt$ = (n: number | undefined) =>
    n == null || Number.isNaN(n) ? "—" : formatDashboardCurrency(n, locale);

  const listQ = activeTab === "stats" ? null : listQueryMap[activeTab];

  return (
    <div data-testid="ap-movement-report-screen">
      <ReportPageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        filterBar={
          <FilterBar
            filtersLabel={filterT("filters")}
            clearAllLabel={filterT("clearAll")}
            removeLabel={filterT("remove")}
            activeCount={filters.search ? 1 : 0}
            pills={[]}
            onRemovePill={() => undefined}
            onClearAll={clearAll}
            searchValue={filters.search}
            searchPlaceholder={filterT("searchPlaceholder")}
            searchAriaLabel={filterT("search")}
            onSearchChange={(value) => setFilter("search", value)}
          />
        }
      />

      {!selectedShopId ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("noShop")}</p>
      ) : (
        <>
          <nav className="mb-4 flex flex-wrap gap-2" aria-label={t("tabsAria")}>
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                  activeTab === tab.id
                    ? "bg-teal-700 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                }`}
              >
                {t(tab.labelKey)}
              </button>
            ))}
          </nav>

          {activeTab === "stats" ? (
            statsQ.error ? (
              <ErrorBlock message={t("error", { message: toError(statsQ.error)?.message ?? "Unknown error" })} onRetry={() => void statsQ.refetch()} retryText={t("retry")} />
            ) : statsQ.isLoading ? (
              <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <KpiMetricSkeleton key={idx} />
                ))}
              </section>
            ) : (
              <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
                <dl className="grid gap-3 sm:grid-cols-3">
                  <Metric label={t("openingBalance")} value={fmt$(statsQ.data?.openingBalance)} helpText={t("helpOpeningBalance")} />
                  <Metric label={t("purchases")} value={fmt$(statsQ.data?.purchases)} helpText={t("helpPurchases")} />
                  <Metric label={t("returns")} value={fmt$(statsQ.data?.returns)} helpText={t("helpReturns")} />
                  <Metric label={t("adjustments")} value={fmt$(statsQ.data?.adjustments)} helpText={t("helpAdjustments")} />
                  <Metric label={t("stockTransfers")} value={fmt$(statsQ.data?.stockTransfers)} helpText={t("helpStockTransfers")} />
                  <Metric label={t("closingBalance")} value={fmt$(statsQ.data?.closingBalance)} helpText={t("helpClosingBalance")} />
                </dl>
              </section>
            )
          ) : listQ?.error ? (
            <ErrorBlock message={t("error", { message: toError(listQ.error)?.message ?? "Unknown error" })} onRetry={() => void listQ.refetch()} retryText={t("retry")} />
          ) : listQ?.isLoading ? (
            <section className="grid gap-3 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, idx) => (
                <KpiMetricSkeleton key={idx} />
              ))}
            </section>
          ) : !listQ?.data?.records?.length ? (
            <p className="text-sm text-gray-500 dark:text-gray-400">{t("empty")}</p>
          ) : (
            <ApMovementTable records={listQ.data} t={t} fmt$={fmt$} />
          )}
        </>
      )}
    </div>
  );
};

function ApMovementTable({
  records,
  t,
  fmt$,
}: {
  records: ApMovementListResponse;
  t: (key: string) => string;
  fmt$: (n: number | undefined) => string;
}) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[840px] text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700">
              <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colDate")}</th>
              <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colInvoicePo")}</th>
              <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colItem")}</th>
              <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colSupplier")}</th>
              <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colQty")}</th>
              <th className="py-2 font-medium text-gray-600 dark:text-gray-300">{t("colAmount")}</th>
            </tr>
          </thead>
          <tbody>
            {(records.records ?? []).map((row: ApMovementRecord, idx: number) => (
              <tr key={row._id ?? idx} className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2 pr-2 text-gray-700 dark:text-gray-200">{row.date ? new Date(row.date).toLocaleDateString() : "—"}</td>
                <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{row.invoiceNo ?? row.poNo ?? "—"}</td>
                <td className="py-2 pr-2 text-gray-700 dark:text-gray-200">{row.itemName ?? "—"}</td>
                <td className="py-2 pr-2 text-gray-700 dark:text-gray-200">{row.supplierName ?? "—"}</td>
                <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{row.quantity ?? "—"}</td>
                <td className="py-2 font-mono text-gray-900 dark:text-gray-100">{fmt$(row.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Metric({ label, value, helpText }: { label: string; value: string; helpText?: string }) {
  return <KpiMetric label={label} value={value} helpText={helpText} />;
}

function ErrorBlock({
  message,
  onRetry,
  retryText,
}: {
  message: string;
  onRetry: () => void;
  retryText: string;
}) {
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
      <p>{message}</p>
      <Button type="button" variant="primary" size="sm" className="mt-2" onClick={onRetry}>{retryText}</Button>
    </div>
  );
}
