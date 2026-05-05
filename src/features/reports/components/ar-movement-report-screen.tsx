"use client";



import { Button } from "@/shared/components/ui/button";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import { formatDashboardCurrency } from "@/features/dashboard/lib/dashboard-formatters";
import { KpiMetric } from "@/shared/components/ui/kpi-metric";
import { KpiMetricSkeleton } from "@/shared/components/ui/kpi-metric";
import type { ArMovementBody } from "../types/api-report-types";
import { FilterBar } from "@/shared/components/ui/filter-bar";
import { FilterChipGroup } from "@/shared/components/ui/filter-chip-group";
import { FilterInlinePanel } from "@/shared/components/ui/filter-inline-panel";
import { FilterSection } from "@/shared/components/ui/filter-section";
import { useUrlFilters, type UrlFilterFieldSchema } from "@/shared/hooks/use-url-filters";
import { toError } from "@/shared/lib/to-error";
import { useLocation } from "@/shared/providers/location-provider";

import { useArMovementReport } from "../hooks/use-ar-movement-report";
import { useReportsRange } from "../hooks/use-reports-range";
import { ReportPageHeader } from "./report-page-header";

interface ArMovementFilters {
  finalizeType: string[];
  thirdPartyAccount: string[];
}

export const ArMovementReportScreen = () => {
  const t = useTranslations("reports.arMovement");
  const filterT = useTranslations("reports.filters");
  const locale = useLocale();
  const { startIso, endIso } = useReportsRange();
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();
  const [filterOpen, setFilterOpen] = useState(false);

  const { filters, setFilter, toggleArrayItem, removeFilter, clearAll, activeCount, activePills } =
    useUrlFilters<ArMovementFilters>([
      {
        key: "finalizeType",
        label: filterT("finalizeType"),
        type: "string[]",
        defaultValue: [],
        toPillValue: (value: string | string[] | boolean) =>
          Array.isArray(value) && value.length > 0 ? `${value.length}` : null,
      },
      {
        key: "thirdPartyAccount",
        label: filterT("thirdPartyAccount"),
        type: "string[]",
        defaultValue: [],
        toPillValue: (value: string | string[] | boolean) =>
          Array.isArray(value) && value.length > 0 ? `${value.length}` : null,
      },
    ] as UrlFilterFieldSchema[]);

  const body = useMemo((): ArMovementBody | null => {
    if (!selectedShopId) return null;
    return {
      getDataByQuery: "Work backwards",
      skip: 0,
      isFirstPage: true,
      page: 0,
      limit: 50,
      sort: "",
      order: -1,
      search: "",
      startDate: startIso,
      endDate: endIso,
      shopIds: [selectedShopId],
      finalizeType: filters.finalizeType,
      thirdPartyAccount: filters.thirdPartyAccount,
    };
  }, [endIso, filters, selectedShopId, startIso]);

  const query = useArMovementReport(body, selectedCompanyId, selectedShopId, locationLoading);
  const summary = query.data?.data;
  const rows = query.data?.records ?? [];

  const fmt$ = (n: number | undefined) =>
    n == null || Number.isNaN(n) ? "—" : formatDashboardCurrency(n, locale);

  return (
    <div data-testid="ar-movement-report-screen">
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
        <FilterSection title={filterT("finalizeType")} count={filters.finalizeType.length}>
          <FilterChipGroup
            items={[
              { id: "fullyPaid", label: filterT("paidFull") },
              { id: "partiallyPaid", label: filterT("paidPartial") },
              { id: "notFinalized", label: filterT("unpaid") },
              { id: "accountsReceivable", label: filterT("accountsReceivable") },
            ]}
            selected={filters.finalizeType}
            onToggle={(id) => toggleArrayItem("finalizeType", id)}
          />
        </FilterSection>

        <FilterSection title={filterT("thirdPartyAccount")} count={filters.thirdPartyAccount.length}>
          <input
            type="text"
            value={filters.thirdPartyAccount.join(", ")}
            onChange={(e) => {
              const next = e.target.value
                .split(",")
                .map((entry) => entry.trim())
                .filter(Boolean);
              setFilter("thirdPartyAccount", next);
            }}
            placeholder={filterT("csvPlaceholder")}
            className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-2 text-xs text-gray-700 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
          />
        </FilterSection>
          </FilterInlinePanel>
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
          {Array.from({ length: 4 }).map((_, idx) => (
            <KpiMetricSkeleton key={idx} />
          ))}
        </section>
      ) : (
        <>
          <section className="mb-6 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("summaryHeading")}</h2>
            <dl className="mt-3 grid gap-3 sm:grid-cols-4">
              <Metric label={t("startingBalance")} value={fmt$(summary?.startingBalance)} helpText={t("helpStartingBalance")} />
              <Metric label={t("sentToAr")} value={fmt$(summary?.sendToAr)} helpText={t("helpSentToAr")} />
              <Metric label={t("paidAgainstAr")} value={fmt$(summary?.paidAgaintsAr)} helpText={t("helpPaidAgainstAr")} />
              <Metric label={t("endingBalance")} value={fmt$(summary?.endingBalance)} helpText={t("helpEndingBalance")} />
            </dl>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("listHeading")}</h2>
            {rows.length === 0 ? (
              <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">{t("empty")}</p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[900px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colDate")}</th>
                      <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colType")}</th>
                      <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colNumber")}</th>
                      <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colCustomer")}</th>
                      <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colDebit")}</th>
                      <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colCredit")}</th>
                      <th className="py-2 font-medium text-gray-600 dark:text-gray-300">{t("colBalance")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, idx) => (
                      <tr key={row._id ?? idx} className="border-b border-gray-100 dark:border-gray-800">
                        <td className="py-2 pr-2 text-gray-700 dark:text-gray-200">
                          {row.transactionDate ? new Date(row.transactionDate).toLocaleDateString(locale) : "—"}
                        </td>
                        <td className="py-2 pr-2 text-gray-700 dark:text-gray-200">{row.transactionType ?? "—"}</td>
                        <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{row.transactionNo ?? row.roCode ?? "—"}</td>
                        <td className="py-2 pr-2 text-gray-700 dark:text-gray-200">{row.customerName ?? "—"}</td>
                        <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{fmt$(row.debit)}</td>
                        <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{fmt$(row.credit)}</td>
                        <td className="py-2 font-mono text-gray-900 dark:text-gray-100">{fmt$(row.balance)}</td>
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

function Metric({ label, value, helpText }: { label: string; value: string; helpText?: string }) {
  return <KpiMetric label={label} value={value} helpText={helpText} />;
}
