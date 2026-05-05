"use client";



import { Button } from "@/shared/components/ui/button";
import { useLocale, useTranslations } from "next-intl";
import { useMemo } from "react";

import { formatDashboardCurrency } from "@/features/dashboard/lib/dashboard-formatters";
import { KpiMetric } from "@/shared/components/ui/kpi-metric";
import { KpiMetricSkeleton } from "@/shared/components/ui/kpi-metric";
import type { InvoiceOutstandingBody } from "../types/api-report-types";
import { toError } from "@/shared/lib/to-error";
import { useLocation } from "@/shared/providers/location-provider";

import { useInvoiceOutstandingKpi, useInvoiceOutstandingList } from "../hooks/use-invoice-outstanding-report";
import { useReportsRange } from "../hooks/use-reports-range";
import { ReportPageHeader } from "./report-page-header";

export const InvoiceOutstandingScreen = () => {
  const t = useTranslations("reports.invoiceOutstanding");
  const locale = useLocale();
  const { startIso, endIso, dateType } = useReportsRange();
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();

  const body = useMemo((): InvoiceOutstandingBody | null => {
    if (!selectedShopId) return null;
    return {
      startDate: startIso,
      endDate: endIso,
      skip: 0,
      limit: 50,
      sortField: "dueDate",
      sortOrder: 1,
      shopIds: [selectedShopId],
      dateType,
    };
  }, [selectedShopId, startIso, endIso, dateType]);

  const kpiQ = useInvoiceOutstandingKpi(body, selectedCompanyId, selectedShopId, locationLoading);
  const listQ = useInvoiceOutstandingList(body, selectedCompanyId, selectedShopId, locationLoading);

  const fmt$ = (n: number | undefined) =>
    n == null || Number.isNaN(n) ? "—" : formatDashboardCurrency(n, locale);

  return (
    <div data-testid="invoice-outstanding-screen">
      <ReportPageHeader title={t("title")} subtitle={t("subtitle")} />

      {!selectedShopId ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("noShop")}</p>
      ) : (
        <>
          {kpiQ.isLoading ? (
            <section className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <KpiMetricSkeleton key={idx} />
              ))}
            </section>
          ) : kpiQ.error ? (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
              <p>{t("error", { message: toError(kpiQ.error)?.message ?? "Unknown error" })}</p>
              <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void kpiQ.refetch()}>{t("retry")}</Button>
            </div>
          ) : kpiQ.data ? (
            <section className="mb-6 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
              <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("kpiHeading")}</h2>
              <dl className="mt-3 grid gap-3 sm:grid-cols-3">
                <Metric label={t("totalOutstanding")} value={fmt$(kpiQ.data.totalOutstanding)} helpText={t("helpTotalOutstanding")} />
                <Metric label={t("totalInvoices")} value={String(kpiQ.data.totalInvoices ?? "—")} helpText={t("helpTotalInvoices")} />
                <Metric label={t("avgDaysOverdue")} value={kpiQ.data.avgDaysOverdue != null ? `${Math.round(kpiQ.data.avgDaysOverdue)}d` : "—"} helpText={t("helpAvgDaysOverdue")} />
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
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colCode")}</th>
                      <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colCustomer")}</th>
                      <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colDueDate")}</th>
                      <th className="py-2 pr-2 text-right font-medium text-gray-600 dark:text-gray-300">{t("colBalance")}</th>
                      <th className="py-2 text-right font-medium text-gray-600 dark:text-gray-300">{t("colDaysOverdue")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {listQ.data.records.map((row, idx) => (
                      <tr key={row._id ?? idx} className="border-b border-gray-100 dark:border-gray-800">
                        <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{row.code ?? "—"}</td>
                        <td className="py-2 pr-2 text-gray-700 dark:text-gray-200">
                          {row.customer?.displayName ?? row.customer?.fullName ?? "—"}
                        </td>
                        <td className="py-2 pr-2 text-gray-700 dark:text-gray-200">{row.dueDate ?? "—"}</td>
                        <td className="py-2 pr-2 text-right font-mono text-gray-900 dark:text-gray-100">{fmt$(row.balance)}</td>
                        <td className="py-2 text-right font-mono text-gray-700 dark:text-gray-200">
                          {row.daysOverdue != null ? `${row.daysOverdue}d` : "—"}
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

function Metric({ label, value, helpText }: { label: string; value: string; helpText?: string }) {
  return <KpiMetric label={label} value={value} helpText={helpText} />;
}
