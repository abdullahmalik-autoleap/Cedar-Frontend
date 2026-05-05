"use client";



import { Button } from "@/shared/components/ui/button";
import { BarChart } from "@tremor/react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo } from "react";

import { formatDashboardCurrency } from "@/features/dashboard/lib/dashboard-formatters";
import { CardHeaderInfo } from "@/shared/components/ui/card-header-info";
import { KpiMetric } from "@/shared/components/ui/kpi-metric";
import { KpiMetricSkeleton } from "@/shared/components/ui/kpi-metric";
import { toError } from "@/shared/lib/to-error";
import { useLocation } from "@/shared/providers/location-provider";

import { useLiveThroughputReport } from "../hooks/use-live-throughput-report";
import { ReportPageHeader } from "./report-page-header";

interface LiveThroughputFunnelReportScreenProps {
  hideHeader?: boolean;
}

export const LiveThroughputFunnelReportScreen = ({
  hideHeader = false,
}: LiveThroughputFunnelReportScreenProps) => {
  const t = useTranslations("reports.liveThroughput");
  const locale = useLocale();
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();
  const { metrics, isLoading, error, refetchAll } = useLiveThroughputReport(
    selectedCompanyId,
    selectedShopId,
    locationLoading
  );
  const metricInfoAria = t("metricInfoAria");

  const formatCurrency = (value: number) => formatDashboardCurrency(value, locale);
  const formatHours = (value: number) => `${value.toFixed(1)}h`;
  const formatPercent = (value: number) => `${(value * 100).toFixed(1)}%`;
  const chartRows = useMemo(
    () =>
      metrics.stages.map((stage) => ({
        stage: stage.columnName,
        cars: stage.cardCount,
        dollars: stage.totalAmount,
        billableHours: stage.totalBillableHours,
      })),
    [metrics.stages]
  );

  return (
    <div data-testid="live-throughput-report-screen">
      {!hideHeader && <ReportPageHeader title={t("title")} subtitle={t("subtitle")} />}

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
          <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("summaryHeading")}</h2>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <Metric
                ariaLabel={metricInfoAria}
                label={t("carsInFunnel")}
                helpText={t("carsInFunnelInfo")}
                value={String(metrics.summary.cars)}
              />
              <Metric
                ariaLabel={metricInfoAria}
                label={t("writtenAmount")}
                helpText={t("writtenAmountInfo")}
                value={formatCurrency(metrics.summary.writtenAmount)}
              />
              <Metric
                ariaLabel={metricInfoAria}
                label={t("billableHours")}
                helpText={t("billableHoursInfo")}
                value={formatHours(metrics.summary.billableHours)}
              />
              <Metric
                ariaLabel={metricInfoAria}
                label={t("avgStageAge")}
                helpText={t("avgStageAgeInfo")}
                value={formatHours(metrics.summary.avgStageAgeHours)}
              />
              <Metric
                ariaLabel={metricInfoAria}
                label={t("approvedAmount")}
                helpText={t("approvedAmountInfo")}
                value={formatCurrency(metrics.summary.approvedAmount)}
              />
              <Metric
                ariaLabel={metricInfoAria}
                label={t("pendingAmount")}
                helpText={t("pendingAmountInfo")}
                value={formatCurrency(metrics.summary.pendingAmount)}
              />
              <Metric
                ariaLabel={metricInfoAria}
                label={t("declinedAmount")}
                helpText={t("declinedAmountInfo")}
                value={formatCurrency(metrics.summary.declinedAmount)}
              />
              <Metric
                ariaLabel={metricInfoAria}
                label={t("projectedPostedAmount")}
                helpText={t("projectedPostedAmountInfo")}
                value={formatCurrency(metrics.summary.projectedPostedAmount)}
              />
            </dl>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("chartHeading")}</h2>
            <p className="mt-0.5 text-xs text-gray-400 dark:text-gray-500">{t("chartSubtitle")}</p>
            {!chartRows.length ? (
              <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">{t("empty")}</p>
            ) : (
              <div className="mt-3 space-y-4">
                <div>
                  <h3 className="mb-1 text-xs font-medium text-gray-600 dark:text-gray-300">{t("chartCarsTitle")}</h3>
                  <BarChart
                    data={chartRows}
                    index="stage"
                    categories={["cars"]}
                    colors={["teal"]}
                    valueFormatter={(value) => String(Math.round(value))}
                    className="h-36 text-xs"
                    showAnimation
                  />
                </div>
                <div>
                  <h3 className="mb-1 text-xs font-medium text-gray-600 dark:text-gray-300">{t("chartDollarsTitle")}</h3>
                  <BarChart
                    data={chartRows}
                    index="stage"
                    categories={["dollars"]}
                    colors={["indigo"]}
                    valueFormatter={formatCurrency}
                    className="h-36 text-xs"
                    showAnimation
                  />
                </div>
                <div>
                  <h3 className="mb-1 text-xs font-medium text-gray-600 dark:text-gray-300">{t("chartBillableHoursTitle")}</h3>
                  <BarChart
                    data={chartRows}
                    index="stage"
                    categories={["billableHours"]}
                    colors={["amber"]}
                    valueFormatter={formatHours}
                    className="h-36 text-xs"
                    showAnimation
                  />
                </div>
              </div>
            )}
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("funnelHeading")}</h2>
            {!metrics.stages.length ? (
              <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">{t("empty")}</p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[980px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <MetricColumnHeader ariaLabel={metricInfoAria} label={t("colStage")} helpText={t("colStageInfo")} />
                      <MetricColumnHeader ariaLabel={metricInfoAria} label={t("colCards")} helpText={t("colCardsInfo")} />
                      <MetricColumnHeader ariaLabel={metricInfoAria} label={t("colDollars")} helpText={t("colDollarsInfo")} />
                      <MetricColumnHeader ariaLabel={metricInfoAria} label={t("colBillableHours")} helpText={t("colBillableHoursInfo")} />
                      <MetricColumnHeader ariaLabel={metricInfoAria} label={t("colAvgAge")} helpText={t("colAvgAgeInfo")} />
                      <MetricColumnHeader ariaLabel={metricInfoAria} label={t("colMaxAge")} helpText={t("colMaxAgeInfo")} />
                      <MetricColumnHeader ariaLabel={metricInfoAria} label={t("colFlags")} helpText={t("colFlagsInfo")} />
                      <MetricColumnHeader ariaLabel={metricInfoAria} label={t("colFlagPressure")} helpText={t("colFlagPressureInfo")} />
                      <MetricColumnHeader ariaLabel={metricInfoAria} label={t("colApprovalMix")} helpText={t("colApprovalMixInfo")} />
                    </tr>
                  </thead>
                  <tbody>
                    {metrics.stages.map((stage) => (
                      <tr key={stage.columnId} className="border-b border-gray-100 dark:border-gray-800">
                        <td className="py-2 pr-2 text-gray-700 dark:text-gray-200">
                          <div className="flex items-center gap-1.5">
                            <span>{stage.columnName}</span>
                            {stage.isReceivables ? (
                              <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
                                {t("badgeReceivables")}
                              </span>
                            ) : null}
                            {stage.isInactive ? (
                              <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                                {t("badgeInactive")}
                              </span>
                            ) : null}
                          </div>
                        </td>
                        <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{stage.cardCount}</td>
                        <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{formatCurrency(stage.totalAmount)}</td>
                        <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{formatHours(stage.totalBillableHours)}</td>
                        <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{formatHours(stage.avgAgeHours)}</td>
                        <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{formatHours(stage.maxAgeHours)}</td>
                        <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">
                          {stage.techFlagCount + stage.officeFlagCount}
                        </td>
                        <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{formatPercent(stage.flagPressure)}</td>
                        <td className="py-2 font-mono text-gray-900 dark:text-gray-100">
                          {stage.cardCount > 0
                            ? `${Math.round((stage.approvedCount / stage.cardCount) * 100)} / ${Math.round((stage.pendingCount / stage.cardCount) * 100)} / ${Math.round((stage.declinedCount / stage.cardCount) * 100)}`
                            : "0 / 0 / 0"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("writersHeading")}</h2>
            {!metrics.writerMetrics.length ? (
              <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">{t("empty")}</p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <MetricColumnHeader ariaLabel={metricInfoAria} label={t("colWriter")} helpText={t("colWriterInfo")} />
                      <MetricColumnHeader ariaLabel={metricInfoAria} label={t("colWritten")} helpText={t("colWrittenInfo")} />
                      <MetricColumnHeader ariaLabel={metricInfoAria} label={t("colApproved")} helpText={t("colApprovedInfo")} />
                      <MetricColumnHeader ariaLabel={metricInfoAria} label={t("colCloseRatio")} helpText={t("colCloseRatioInfo")} />
                      <MetricColumnHeader ariaLabel={metricInfoAria} label={t("colApprovalLag")} helpText={t("colApprovalLagInfo")} />
                    </tr>
                  </thead>
                  <tbody>
                    {metrics.writerMetrics.map((row) => (
                      <tr key={row.writerName} className="border-b border-gray-100 dark:border-gray-800">
                        <td className="py-2 pr-2 text-gray-700 dark:text-gray-200">{row.writerName}</td>
                        <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{formatCurrency(row.writtenAmount)}</td>
                        <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{formatCurrency(row.approvedAmount)}</td>
                        <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{formatPercent(row.closeRatio)}</td>
                        <td className="py-2 font-mono text-gray-900 dark:text-gray-100">{formatHours(row.pendingApprovalLagHours)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="grid gap-6 xl:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
              <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("techLagHeading")}</h2>
              {!metrics.techLagMetrics.length ? (
                <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">{t("empty")}</p>
              ) : (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[420px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-gray-700">
                        <MetricColumnHeader ariaLabel={metricInfoAria} label={t("colTech")} helpText={t("colTechInfo")} />
                        <MetricColumnHeader ariaLabel={metricInfoAria} label={t("colQueueCount")} helpText={t("colQueueCountInfo")} />
                        <MetricColumnHeader ariaLabel={metricInfoAria} label={t("colStartLag")} helpText={t("colStartLagInfo")} />
                      </tr>
                    </thead>
                    <tbody>
                      {metrics.techLagMetrics.map((row) => (
                        <tr key={row.techName} className="border-b border-gray-100 dark:border-gray-800">
                          <td className="py-2 pr-2 text-gray-700 dark:text-gray-200">{row.techName}</td>
                          <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{row.approvedNotStartedCount}</td>
                          <td className="py-2 font-mono text-gray-900 dark:text-gray-100">{formatHours(row.avgStartLagHours)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
              <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("stuckHeading")}</h2>
              {!metrics.stuckOrders.length ? (
                <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">{t("empty")}</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {metrics.stuckOrders.map((order) => (
                    <li key={order.orderId} className="rounded-lg border border-gray-200 p-2.5 dark:border-gray-700">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-mono text-sm font-semibold text-gray-900 dark:text-gray-100">{order.code}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{formatHours(order.ageHours)}</p>
                      </div>
                      <p className="mt-0.5 text-sm text-gray-700 dark:text-gray-200">{order.customerName}</p>
                      <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                        {order.reason === "pending-approval" ? t("reasonPending") : t("reasonApprovedNotStarted")} ·{" "}
                        {formatCurrency(order.amount)}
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
  ariaLabel,
  label,
  helpText,
  value,
}: {
  ariaLabel: string;
  label: string;
  helpText: string;
  value: string;
}) {
  return <KpiMetric label={label} value={value} helpText={helpText} infoAriaLabel={ariaLabel} />;
}

function MetricColumnHeader({
  ariaLabel,
  label,
  helpText,
}: {
  ariaLabel: string;
  label: string;
  helpText: string;
}) {
  return (
    <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">
      <span className="inline-flex items-center gap-1">
        <span>{label}</span>
        <CardHeaderInfo ariaLabel={ariaLabel} text={helpText} />
      </span>
    </th>
  );
}
