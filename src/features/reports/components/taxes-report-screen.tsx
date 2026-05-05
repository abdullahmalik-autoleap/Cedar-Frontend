"use client";



import { Button } from "@/shared/components/ui/button";
import { useLocale, useTranslations } from "next-intl";
import { useMemo } from "react";

import { formatDashboardCurrency } from "@/features/dashboard/lib/dashboard-formatters";
import { KpiMetric } from "@/shared/components/ui/kpi-metric";
import { KpiMetricSkeleton } from "@/shared/components/ui/kpi-metric";
import type { TaxReportBody } from "../types/api-report-types";
import { toError } from "@/shared/lib/to-error";
import { useLocation } from "@/shared/providers/location-provider";

import { useReportsRange } from "../hooks/use-reports-range";
import { useTaxList, useTaxStats } from "../hooks/use-taxes-report";
import { ReportPageHeader } from "./report-page-header";

export const TaxesReportScreen = () => {
  const t = useTranslations("reports.taxes");
  const locale = useLocale();
  const { startIso, endIso, dateType } = useReportsRange();
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();

  const body = useMemo((): TaxReportBody | null => {
    if (!selectedShopId) return null;
    return {
      startDate: startIso,
      endDate: endIso,
      skip: 0,
      limit: 50,
      sortField: "taxName",
      sortOrder: 1,
      shopIds: [selectedShopId],
      dateType,
    };
  }, [selectedShopId, startIso, endIso, dateType]);

  const statsQ = useTaxStats(body, selectedCompanyId, selectedShopId, locationLoading);
  const listQ = useTaxList(body, selectedCompanyId, selectedShopId, locationLoading);

  const fmt$ = (n: number | undefined) =>
    n == null || Number.isNaN(n) ? "—" : formatDashboardCurrency(n, locale);

  return (
    <div data-testid="taxes-report-screen">
      <ReportPageHeader title={t("title")} subtitle={t("subtitle")} />

      {!selectedShopId ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("noShop")}</p>
      ) : (
        <>
          {statsQ.isLoading ? (
            <section className="mb-4 grid gap-3 sm:grid-cols-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <KpiMetricSkeleton key={idx} />
              ))}
            </section>
          ) : statsQ.error ? (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
              <p>{t("error", { message: toError(statsQ.error)?.message ?? "Unknown error" })}</p>
              <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void statsQ.refetch()}>{t("retry")}</Button>
            </div>
          ) : statsQ.data ? (
            <section className="mb-6 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
              <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("statsHeading")}</h2>
              <dl className="mt-3 grid gap-3 sm:grid-cols-3">
                <Metric label={t("totalCollected")} value={fmt$(statsQ.data.totalTaxCollected)} helpText={t("helpTotalCollected")} />
                <Metric label={t("totalTaxable")} value={fmt$(statsQ.data.totalTaxable)} helpText={t("helpTotalTaxable")} />
                <Metric label={t("totalNonTaxable")} value={fmt$(statsQ.data.totalNonTaxable)} helpText={t("helpTotalNonTaxable")} />
              </dl>
            </section>
          ) : null}

          <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("listHeading")}</h2>
            {listQ.error ? (
              <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
                <p>{t("listError", { message: toError(listQ.error)?.message ?? "Unknown error" })}</p>
              </div>
            ) : listQ.isLoading ? (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <KpiMetricSkeleton key={idx} />
                ))}
              </div>
            ) : !listQ.data?.records?.length ? (
              <p className="mt-3 text-sm text-gray-500 dark:text-gray-400" role="status">{t("empty")}</p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[500px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colTaxName")}</th>
                      <th className="py-2 pr-2 text-right font-medium text-gray-600 dark:text-gray-300">{t("colRate")}</th>
                      <th className="py-2 pr-2 text-right font-medium text-gray-600 dark:text-gray-300">{t("colTaxable")}</th>
                      <th className="py-2 text-right font-medium text-gray-600 dark:text-gray-300">{t("colTaxAmount")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {listQ.data.records.map((row, idx) => (
                      <tr key={row._id ?? idx} className="border-b border-gray-100 dark:border-gray-800">
                        <td className="py-2 pr-2 text-gray-900 dark:text-gray-100">{row.taxName ?? "—"}</td>
                        <td className="py-2 pr-2 text-right font-mono text-gray-700 dark:text-gray-200">
                          {row.taxRate != null ? `${Math.round(row.taxRate * 1000) / 10}%` : "—"}
                        </td>
                        <td className="py-2 pr-2 text-right font-mono text-gray-900 dark:text-gray-100">{fmt$(row.taxableAmount)}</td>
                        <td className="py-2 text-right font-mono text-gray-900 dark:text-gray-100">{fmt$(row.taxAmount)}</td>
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
