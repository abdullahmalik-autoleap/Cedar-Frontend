"use client";



import { Button } from "@/shared/components/ui/button";
import { useTranslations } from "next-intl";
import { useMemo } from "react";

import type { WarrantiesBody } from "../types/api-report-types";
import { KpiMetricSkeleton } from "@/shared/components/ui/kpi-metric";
import { toError } from "@/shared/lib/to-error";
import { useLocation } from "@/shared/providers/location-provider";

import { useReportsRange } from "../hooks/use-reports-range";
import { useWarrantiesReport } from "../hooks/use-warranties-report";
import { ReportPageHeader } from "./report-page-header";

export const WarrantiesReportScreen = () => {
  const t = useTranslations("reports.warranties");
  const { startIso, endIso } = useReportsRange();
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();

  const body = useMemo((): WarrantiesBody | null => {
    if (!selectedShopId) return null;
    return {
      startDate: startIso,
      endDate: endIso,
      skip: 0,
      limit: 50,
      sort: "transactionDate",
      order: -1,
      shopIds: [selectedShopId],
    };
  }, [endIso, selectedShopId, startIso]);

  const query = useWarrantiesReport(body, selectedCompanyId, selectedShopId, locationLoading);
  const rows = query.data?.records ?? [];
  const fmtDate = (value: string | undefined) => {
    if (!value) return "—";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleDateString();
  };

  return (
    <div data-testid="warranties-report-screen">
      <ReportPageHeader title={t("title")} subtitle={t("subtitle")} />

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
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colWarranty")}</th>
                  <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colItem")}</th>
                  <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colRo")}</th>
                  <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colType")}</th>
                  <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colCustomer")}</th>
                  <th className="py-2 font-medium text-gray-600 dark:text-gray-300">{t("colDate")}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => (
                  <tr key={row._id ?? idx} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{row.warrantyNumber ?? "—"}</td>
                    <td className="py-2 pr-2 text-gray-700 dark:text-gray-200">{row.itemName ?? "—"}</td>
                    <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{row.roCode ?? "—"}</td>
                    <td className="py-2 pr-2 text-gray-700 dark:text-gray-200">{row.warrantyType ?? "—"}</td>
                    <td className="py-2 pr-2 text-gray-700 dark:text-gray-200">{row.customerName ?? "—"}</td>
                    <td className="py-2 text-gray-700 dark:text-gray-200">{fmtDate(row.transactionDate)}</td>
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
