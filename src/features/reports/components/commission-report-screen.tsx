"use client";



import { Button } from "@/shared/components/ui/button";
import { useLocale, useTranslations } from "next-intl";
import { useMemo } from "react";

import { formatDashboardCurrency } from "@/features/dashboard/lib/dashboard-formatters";
import type { CommissionSummaryParams } from "../types/api-report-types";
import { FilterBar } from "@/shared/components/ui/filter-bar";
import { KpiMetricSkeleton } from "@/shared/components/ui/kpi-metric";
import { useUrlFilters, type UrlFilterFieldSchema } from "@/shared/hooks/use-url-filters";
import { toError } from "@/shared/lib/to-error";
import { useLocation } from "@/shared/providers/location-provider";

import { useCommissionReport } from "../hooks/use-commission-report";
import { useReportsRange } from "../hooks/use-reports-range";
import { ReportPageHeader } from "./report-page-header";

interface CommissionFilters {
  search: string;
}

export const CommissionReportScreen = () => {
  const t = useTranslations("reports.commission");
  const filterT = useTranslations("reports.filters");
  const locale = useLocale();
  const { startIso, endIso, dateType } = useReportsRange();
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();
  const { filters, setFilter, clearAll } = useUrlFilters<CommissionFilters>([
    { key: "search", label: filterT("search"), type: "string", defaultValue: "" },
  ] as UrlFilterFieldSchema[]);

  const params = useMemo((): CommissionSummaryParams | null => {
    if (!selectedShopId) return null;
    return {
      limit: 50,
      page: 1,
      sortField: "name",
      sortOrder: 1,
      search: filters.search,
      paidDateStart: startIso,
      paidDateEnd: endIso,
      shopIds: selectedShopId,
      dateType,
    };
  }, [dateType, endIso, filters.search, selectedShopId, startIso]);

  const query = useCommissionReport(params, selectedCompanyId, selectedShopId, locationLoading);

  const rows = query.data?.records ?? [];
  const fmt$ = (n: number | undefined) =>
    n == null || Number.isNaN(n) ? "—" : formatDashboardCurrency(n, locale);

  return (
    <div data-testid="commission-report-screen">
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
      ) : query.error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          <p>{t("error", { message: toError(query.error)?.message ?? "Unknown error" })}</p>
          <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void query.refetch()}>{t("retry")}</Button>
        </div>
      ) : query.isLoading ? (
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <KpiMetricSkeleton key={idx} />
          ))}
        </section>
      ) : rows.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("empty")}</p>
      ) : (
        <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
          <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("listHeading")}</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colName")}</th>
                  <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colTotalRos")}</th>
                  <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colTotalCommission")}</th>
                  <th className="py-2 font-medium text-gray-600 dark:text-gray-300">{t("colAvgCommission")}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => (
                  <tr key={row._id ?? idx} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="py-2 pr-2 text-gray-700 dark:text-gray-200">{row.name ?? "—"}</td>
                    <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{row.totalROs ?? "—"}</td>
                    <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{fmt$(row.totalCommission)}</td>
                    <td className="py-2 font-mono text-gray-900 dark:text-gray-100">{fmt$(row.avgCommission)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
