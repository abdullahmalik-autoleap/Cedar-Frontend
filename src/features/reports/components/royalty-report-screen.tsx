"use client";

import { useLocale, useTranslations } from "next-intl";
import { useMemo } from "react";

import { formatDashboardCurrency } from "@/features/dashboard/lib/dashboard-formatters";
import { Button } from "@/shared/components/ui/button";
import { KpiMetric } from "@/shared/components/ui/kpi-metric";
import { KpiMetricSkeleton } from "@/shared/components/ui/kpi-metric";
import type { RoyaltyFeeBody } from "../types/api-report-types";
import { toError } from "@/shared/lib/to-error";
import { useLocation } from "@/shared/providers/location-provider";

import { useReportsRange } from "../hooks/use-reports-range";
import { useRoyaltyKpis, useRoyaltySalesBreakdown } from "../hooks/use-royalty-report";
import { ReportPageHeader } from "./report-page-header";

export const RoyaltyReportScreen = () => {
  const t = useTranslations("reports.royalty");
  const locale = useLocale();
  const { startIso, endIso } = useReportsRange();
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();

  const body = useMemo((): RoyaltyFeeBody | null => {
    if (!selectedShopId) return null;
    return {
      startDate: startIso,
      endDate: endIso,
      shopIds: [selectedShopId],
    };
  }, [endIso, selectedShopId, startIso]);

  const kpiQ = useRoyaltyKpis(body, selectedCompanyId, selectedShopId, locationLoading);
  const breakdownQ = useRoyaltySalesBreakdown(body, selectedCompanyId, selectedShopId, locationLoading);

  const fmt$ = (n: number | undefined) =>
    n == null || Number.isNaN(n) ? "—" : formatDashboardCurrency(n, locale);

  const tiers = Object.entries(kpiQ.data?.customRoyalty ?? {});

  return (
    <div data-testid="royalty-report-screen">
      <ReportPageHeader title={t("title")} subtitle={t("subtitle")} />

      {!selectedShopId ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("noShop")}</p>
      ) : kpiQ.error || breakdownQ.error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          <p>{t("error", { message: toError(kpiQ.error ?? breakdownQ.error)?.message ?? "Unknown error" })}</p>
          <Button
            type="button"
            variant="primary"
            size="sm"
            className="mt-2"
            onClick={() => {
              void kpiQ.refetch();
              void breakdownQ.refetch();
            }}
          >
            {t("retry")}
          </Button>
        </div>
      ) : kpiQ.isLoading || breakdownQ.isLoading ? (
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <KpiMetricSkeleton key={idx} />
          ))}
        </section>
      ) : (
        <>
          <section className="mb-6 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("kpiHeading")}</h2>
            <dl className="mt-3 grid gap-3 sm:grid-cols-4">
              <Metric label={t("totalSales")} value={fmt$(kpiQ.data?.totalShopSale)} helpText={t("helpTotalSales")} />
              <Metric label={t("standardRoyalty")} value={fmt$(kpiQ.data?.standardRoyalty)} helpText={t("helpStandardRoyalty")} />
              <Metric label={t("taxes")} value={fmt$(kpiQ.data?.taxes)} helpText={t("helpTaxes")} />
              <Metric label={t("customTiers")} value={String(tiers.length)} helpText={t("helpCustomTiers")} />
            </dl>
            {tiers.length > 0 ? (
              <ul className="mt-3 space-y-1 text-sm text-gray-600 dark:text-gray-300">
                {tiers.map(([name, value]) => (
                  <li key={name}>
                    {name}: <span className="font-mono">{fmt$(value)}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("breakdownHeading")}</h2>
            {!breakdownQ.data?.records?.length ? (
              <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">{t("empty")}</p>
            ) : (
              <div className="mt-3 space-y-3">
                {breakdownQ.data.records.map((group, idx) => (
                  <details key={`${group.categoryName ?? "group"}-${idx}`} className="rounded-lg border border-gray-200 p-3 dark:border-gray-700">
                    <summary className="cursor-pointer font-medium text-gray-900 dark:text-gray-100">
                      {group.categoryName ?? "—"} - {fmt$(group.totalSale)}
                    </summary>
                    <div className="mt-2 overflow-x-auto">
                      <table className="w-full min-w-[520px] text-left text-sm">
                        <thead>
                          <tr className="border-b border-gray-200 dark:border-gray-700">
                            <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colCode")}</th>
                            <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colTitle")}</th>
                            <th className="py-2 font-medium text-gray-600 dark:text-gray-300">{t("colSales")}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(group.records ?? []).map((row, rowIdx) => (
                            <tr key={`${row.code ?? "code"}-${rowIdx}`} className="border-b border-gray-100 dark:border-gray-800">
                              <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{row.code ?? "—"}</td>
                              <td className="py-2 pr-2 text-gray-700 dark:text-gray-200">{row.title ?? "—"}</td>
                              <td className="py-2 font-mono text-gray-900 dark:text-gray-100">{fmt$(row.sales)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </details>
                ))}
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
