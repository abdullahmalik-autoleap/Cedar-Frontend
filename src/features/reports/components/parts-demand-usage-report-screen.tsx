"use client";



import { Button } from "@/shared/components/ui/button";
import { useLocale, useTranslations } from "next-intl";

import { formatDashboardCurrency } from "@/features/dashboard/lib/dashboard-formatters";
import { KpiMetric } from "@/shared/components/ui/kpi-metric";
import { KpiMetricSkeleton } from "@/shared/components/ui/kpi-metric";
import { toError } from "@/shared/lib/to-error";
import { useLocation } from "@/shared/providers/location-provider";

import { usePartsDemandUsageReport } from "../hooks/use-parts-demand-usage-report";
import { useReportsRange } from "../hooks/use-reports-range";
import { ReportPageHeader } from "./report-page-header";

export const PartsDemandUsageReportScreen = () => {
  const t = useTranslations("reports.partsDemand");
  const locale = useLocale();
  const { startIso, endIso } = useReportsRange();
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();

  const { metrics, isLoading, error, refetchAll } = usePartsDemandUsageReport({
    companyId: selectedCompanyId,
    shopId: selectedShopId,
    locationLoading,
    startIso,
    endIso,
  });

  const fmt$ = (n: number) => formatDashboardCurrency(n, locale);
  const fmtPct = (n: number) => `${(n * 100).toFixed(1)}%`;

  return (
    <div data-testid="parts-demand-usage-report-screen">
      <ReportPageHeader title={t("title")} subtitle={t("subtitle")} />

      {!selectedShopId ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("noShop")}</p>
      ) : isLoading ? (
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
          <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("kpiHeading")}</h2>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <Metric label={t("specialOrderRate")} value={fmtPct(metrics.kpis.specialOrderRate)} helpText={t("helpSpecialOrderRate")} />
              <Metric label={t("rushOrderRate")} value={fmtPct(metrics.kpis.rushOrderRate)} helpText={t("helpRushOrderRate")} />
              <Metric label={t("returnRate")} value={fmtPct(metrics.kpis.returnRate)} helpText={t("helpReturnRate")} />
              <Metric label={t("coreRecoveryRate")} value={fmtPct(metrics.kpis.coreRecoveryRate)} helpText={t("helpCoreRecoveryRate")} />
              <Metric label={t("grossProfitDrag")} value={fmt$(metrics.kpis.grossProfitDrag)} helpText={t("helpGrossProfitDrag")} />
              <Metric label={t("stockoutCandidates")} value={String(metrics.kpis.stockoutCandidates)} helpText={t("helpStockoutCandidates")} />
              <Metric label={t("deadStockCandidates")} value={String(metrics.kpis.deadStockCandidates)} helpText={t("helpDeadStockCandidates")} />
              <Metric
                label={t("purchases")}
                value={fmt$(metrics.movementStats.purchases ?? 0)}
                helpText={t("helpPurchases")}
              />
            </dl>
          </section>

          <section className="grid gap-6 xl:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
              <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("categoryHeading")}</h2>
              {!metrics.categoryUsage.length ? (
                <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">{t("empty")}</p>
              ) : (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[420px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-gray-700">
                        <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colCategory")}</th>
                        <th className="py-2 font-medium text-gray-600 dark:text-gray-300">{t("colDemandUnits")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {metrics.categoryUsage.map((row) => (
                        <tr key={row.category} className="border-b border-gray-100 dark:border-gray-800">
                          <td className="py-2 pr-2 text-gray-700 dark:text-gray-200">{row.category}</td>
                          <td className="py-2 font-mono text-gray-900 dark:text-gray-100">{row.demandUnits}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
              <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("vendorHeading")}</h2>
              {!metrics.vendorReliability.length ? (
                <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">{t("empty")}</p>
              ) : (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[520px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-gray-700">
                        <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colVendor")}</th>
                        <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colPurchasedQty")}</th>
                        <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colReturnedQty")}</th>
                        <th className="py-2 font-medium text-gray-600 dark:text-gray-300">{t("colFillRate")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {metrics.vendorReliability.map((row) => (
                        <tr key={row.supplierName} className="border-b border-gray-100 dark:border-gray-800">
                          <td className="py-2 pr-2 text-gray-700 dark:text-gray-200">{row.supplierName}</td>
                          <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{row.purchasedQty}</td>
                          <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{row.returnedQty}</td>
                          <td className="py-2 font-mono text-gray-900 dark:text-gray-100">{fmtPct(row.fillRate)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>

          <section className="grid gap-6 xl:grid-cols-2">
            <CandidateList title={t("stockoutHeading")} rows={metrics.stockouts} emptyLabel={t("empty")} formatCurrency={fmt$} />
            <CandidateList title={t("deadStockHeading")} rows={metrics.deadStock} emptyLabel={t("empty")} formatCurrency={fmt$} />
          </section>
        </div>
      )}
    </div>
  );
};

function Metric({ label, value, helpText }: { label: string; value: string; helpText?: string }) {
  return <KpiMetric label={label} value={value} helpText={helpText} />;
}

interface CandidateRow {
  code: string;
  title: string;
  quantity: number;
  value: number;
}

function CandidateList({
  title,
  rows,
  emptyLabel,
  formatCurrency,
}: {
  title: string;
  rows: CandidateRow[];
  emptyLabel: string;
  formatCurrency: (value: number) => string;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
      <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{title}</h2>
      {!rows.length ? (
        <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">{emptyLabel}</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {rows.map((row) => (
            <li key={`${title}-${row.code}`} className="rounded-lg border border-gray-200 p-2.5 dark:border-gray-700">
              <p className="font-mono text-sm font-semibold text-gray-900 dark:text-gray-100">{row.code}</p>
              <p className="text-sm text-gray-700 dark:text-gray-200">{row.title}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Qty {row.quantity} · {formatCurrency(row.value)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
