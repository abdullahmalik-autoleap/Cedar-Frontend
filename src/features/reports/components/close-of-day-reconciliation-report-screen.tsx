"use client";



import { Button } from "@/shared/components/ui/button";
import { useLocale, useTranslations } from "next-intl";
import { useMemo } from "react";

import { formatDashboardCurrency } from "@/features/dashboard/lib/dashboard-formatters";
import { KpiMetric } from "@/shared/components/ui/kpi-metric";
import { KpiMetricSkeleton } from "@/shared/components/ui/kpi-metric";
import { toError } from "@/shared/lib/to-error";
import { useLocation } from "@/shared/providers/location-provider";

import { useCloseOfDayReconciliationReport } from "../hooks/use-close-of-day-reconciliation-report";
import { generateHeadline } from "../lib/report-headline";
import { getPriorReportsRange } from "../lib/reports-period";
import { ReportHeadline } from "./report-headline";
import { useReportsRange } from "../hooks/use-reports-range";
import { ReportPageHeader } from "./report-page-header";

export const CloseOfDayReconciliationReportScreen = () => {
  const t = useTranslations("reports.closeDay");
  const locale = useLocale();
  const { startIso, endIso, dateType } = useReportsRange();
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();

  const { metrics, isLoading, error, refetchAll } = useCloseOfDayReconciliationReport({
    companyId: selectedCompanyId,
    shopId: selectedShopId,
    locationLoading,
    startIso,
    endIso,
    dateType,
  });
  const priorRange = useMemo(() => getPriorReportsRange(startIso, endIso), [endIso, startIso]);
  const prior = useCloseOfDayReconciliationReport({
    companyId: selectedCompanyId,
    shopId: selectedShopId,
    locationLoading,
    startIso: priorRange?.startDate ?? startIso,
    endIso: priorRange?.endDate ?? endIso,
    dateType,
  });

  const fmt$ = (n: number) => formatDashboardCurrency(n, locale);
  const fmtPct = (n: number) => `${(n * 100).toFixed(1)}%`;

  return (
    <div data-testid="close-of-day-report-screen">
      <ReportPageHeader title={t("title")} subtitle={t("subtitle")} />

      {!selectedShopId ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("noShop")}</p>
      ) : isLoading ? (
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <KpiMetricSkeleton key={idx} />
          ))}
        </section>
      ) : error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          <p>{t("error", { message: toError(error)?.message ?? "Unknown error" })}</p>
          <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void refetchAll()}>{t("retry")}</Button>
        </div>
      ) : (
        <div className="space-y-6">
          <ReportHeadline
            {...generateHeadline(
              [
                {
                  label: t("postedSales"),
                  current: metrics.totals.postedSales,
                  prior: prior.metrics.totals.postedSales,
                },
                {
                  label: t("closeRatio"),
                  current: metrics.closeRatio,
                  prior: prior.metrics.closeRatio,
                },
              ],
              t("headlineFallback")
            )}
          />
          <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("summaryHeading")}</h2>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <Metric label={t("postedRoCount")} value={String(metrics.postedRoCount)} delta={pctDelta(metrics.postedRoCount, prior.metrics.postedRoCount)} helpText={t("helpPostedRoCount")} />
              <Metric label={t("closeRatio")} value={fmtPct(metrics.closeRatio)} delta={pctDelta(metrics.closeRatio, prior.metrics.closeRatio)} helpText={t("helpCloseRatio")} />
              <Metric label={t("effectiveLaborRate")} value={fmt$(metrics.effectiveLaborRate)} delta={pctDelta(metrics.effectiveLaborRate, prior.metrics.effectiveLaborRate)} helpText={t("helpEffectiveLaborRate")} />
              <Metric label={t("avgRoSales")} value={fmt$(metrics.avgRoSales)} delta={pctDelta(metrics.avgRoSales, prior.metrics.avgRoSales)} helpText={t("helpAvgRoSales")} />
              <Metric label={t("avgRoProfit")} value={fmt$(metrics.avgRoProfit)} delta={pctDelta(metrics.avgRoProfit, prior.metrics.avgRoProfit)} helpText={t("helpAvgRoProfit")} />
              <Metric label={t("postedSales")} value={fmt$(metrics.totals.postedSales)} delta={pctDelta(metrics.totals.postedSales, prior.metrics.totals.postedSales)} helpText={t("helpPostedSales")} />
              <Metric label={t("cashiered")} value={fmt$(metrics.totals.cashiered)} delta={pctDelta(metrics.totals.cashiered, prior.metrics.totals.cashiered)} helpText={t("helpCashiered")} />
              <Metric label={t("variance")} value={fmt$(metrics.totals.variance)} delta={pctDelta(metrics.totals.variance, prior.metrics.totals.variance)} helpText={t("helpVariance")} />
            </dl>
          </section>

          <section className="grid gap-6 xl:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
              <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("reconciliationHeading")}</h2>
              <dl className="mt-3 space-y-2 text-sm">
                <Line label={t("postedSales")} value={fmt$(metrics.totals.postedSales)} />
                <Line label={t("sentToAr")} value={fmt$(metrics.totals.sentToAr)} />
                <Line label={t("paidAgainstAr")} value={fmt$(metrics.totals.paidAgainstAr)} />
                <Line label={t("expectedCashiered")} value={fmt$(metrics.totals.expectedCashiered)} />
                <Line label={t("cashiered")} value={fmt$(metrics.totals.cashiered)} />
                <Line label={t("variance")} value={fmt$(metrics.totals.variance)} />
              </dl>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
              <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("paymentsHeading")}</h2>
              {!metrics.paymentMethodBreakdown.length ? (
                <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">{t("empty")}</p>
              ) : (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[420px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-gray-700">
                        <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colMethod")}</th>
                        <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colCount")}</th>
                        <th className="py-2 font-medium text-gray-600 dark:text-gray-300">{t("colAmount")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {metrics.paymentMethodBreakdown.map((row) => (
                        <tr key={row.method} className="border-b border-gray-100 dark:border-gray-800">
                          <td className="py-2 pr-2 text-gray-700 dark:text-gray-200">{row.method}</td>
                          <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{row.paymentCount}</td>
                          <td className="py-2 font-mono text-gray-900 dark:text-gray-100">{fmt$(row.totalAmount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>

          <section className="grid gap-6 xl:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
              <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("writersHeading")}</h2>
              {!metrics.writerSegments.length ? (
                <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">{t("empty")}</p>
              ) : (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[520px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-gray-700">
                        <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colWriter")}</th>
                        <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colCount")}</th>
                        <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colAmount")}</th>
                        <th className="py-2 font-medium text-gray-600 dark:text-gray-300">{t("colAverageRo")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {metrics.writerSegments.map((row) => (
                        <tr key={row.writerName} className="border-b border-gray-100 dark:border-gray-800">
                          <td className="py-2 pr-2 text-gray-700 dark:text-gray-200">{row.writerName}</td>
                          <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{row.roCount}</td>
                          <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{fmt$(row.totalSales)}</td>
                          <td className="py-2 font-mono text-gray-900 dark:text-gray-100">{fmt$(row.averageRo)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
              <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("exceptionsHeading")}</h2>
              {!metrics.exceptions.length ? (
                <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">{t("noExceptions")}</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {metrics.exceptions.map((row) => (
                    <li key={row.id} className="rounded-lg border border-gray-200 p-2.5 text-sm dark:border-gray-700">
                      <p className="font-mono font-semibold text-gray-900 dark:text-gray-100">{row.code}</p>
                      <p className="text-gray-700 dark:text-gray-200">{row.customerName}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {row.paymentMethod} · {fmt$(row.amount)} ·{" "}
                        {row.reason === "missing-code"
                          ? t("reasonMissingCode")
                          : row.reason === "non-positive-amount"
                            ? t("reasonNonPositive")
                            : t("reasonUnknownMethod")}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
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

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="text-gray-600 dark:text-gray-300">{label}</dt>
      <dd className="font-mono text-gray-900 dark:text-gray-100">{value}</dd>
    </div>
  );
}

function pctDelta(current: number | undefined, prior: number | undefined): string | null {
  if (current == null || prior == null || prior === 0) return null;
  const pctValue = ((current - prior) / Math.abs(prior)) * 100;
  const rounded = Math.round(pctValue * 10) / 10;
  return `${rounded > 0 ? "+" : ""}${rounded}%`;
}
