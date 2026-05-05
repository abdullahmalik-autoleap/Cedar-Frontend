"use client";



import { Button } from "@/shared/components/ui/button";
import { useLocale, useTranslations } from "next-intl";
import { useMemo } from "react";

import { formatDashboardCurrency } from "@/features/dashboard/lib/dashboard-formatters";
import type {
  BusinessSummaryLineBucket,
  BusinessSummaryProfitLine,
  ReportsDateRangeBody,
} from "../types/api-report-types";
import { InsightCard } from "@/shared/components/ui/insight-card";
import { toError } from "@/shared/lib/to-error";
import { useLocation } from "@/shared/providers/location-provider";
import { KpiMetric } from "@/shared/components/ui/kpi-metric";
import { KpiMetricSkeleton } from "@/shared/components/ui/kpi-metric";

import { useBusinessSummaryReport } from "../hooks/use-business-summary-reports";
import { useReportsRange } from "../hooks/use-reports-range";
import { collectBusinessSummaryAnomalies } from "../lib/report-anomalies";
import { generateHeadline } from "../lib/report-headline";
import { getPriorReportsRange } from "../lib/reports-period";
import { ReportHeadline } from "./report-headline";
import { ReportPageHeader } from "./report-page-header";

// ── Helpers ──────────────────────────────────────────
function pctDelta(current: number | undefined, prior: number | undefined): string | null {
  if (current == null || prior == null || prior === 0) return null;
  const p = ((current - prior) / Math.abs(prior)) * 100;
  return `${p >= 0 ? "+" : ""}${Math.round(p * 10) / 10}%`;
}

function fmtPct(n: number | undefined): string {
  if (n == null || Number.isNaN(n)) return "—";
  return `${Math.round(n * 1000) / 10}%`;
}

function fmtPctSimple(n: number | undefined): string {
  if (n == null || Number.isNaN(n)) return "—";
  return `${Math.round(n * 10) / 10}%`;
}

const LINE_TYPE_KEYS = [
  "parts",
  "labor",
  "tire",
  "tireStorage",
  "others",
  "sublets",
  "hazmatFee",
  "discount",
  "roLevelFee",
] as const;

const PROFIT_LINE_KEYS = [
  "parts",
  "labor",
  "tire",
  "tireStorage",
  "others",
  "sublets",
  "hazmatFee",
  "discount",
  "orderLevelDiscount",
  "roLevelFee",
] as const;

// ── Component ────────────────────────────────────────
export const BusinessSummaryScreen = () => {
  const t = useTranslations("reports.businessSummary");
  const tAn = useTranslations("reports.anomalies");
  const locale = useLocale();
  const { startIso, endIso } = useReportsRange();
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();

  const currentBody = useMemo((): ReportsDateRangeBody | null => {
    if (!selectedShopId) return null;
    return { startDate: startIso, endDate: endIso, shopIds: [selectedShopId] };
  }, [selectedShopId, startIso, endIso]);

  const priorRange = useMemo(() => getPriorReportsRange(startIso, endIso), [startIso, endIso]);
  const priorBody = useMemo((): ReportsDateRangeBody | null => {
    if (!selectedShopId || !priorRange) return null;
    return {
      startDate: priorRange.startDate,
      endDate: priorRange.endDate,
      shopIds: [selectedShopId],
    };
  }, [priorRange, selectedShopId]);

  const currentQ = useBusinessSummaryReport(currentBody, selectedCompanyId, selectedShopId, locationLoading);
  const priorQ = useBusinessSummaryReport(priorBody, selectedCompanyId, selectedShopId, locationLoading);

  const anomalies = useMemo(() => {
    if (!currentQ.data) return [];
    return collectBusinessSummaryAnomalies(currentQ.data, priorQ.data);
  }, [currentQ.data, priorQ.data]);

  const fmt$ = (n: number | undefined) =>
    n == null || Number.isNaN(n) ? "—" : formatDashboardCurrency(n, locale);
  const priorLabel = t("priorPeriod");

  const d = currentQ.data;
  const hasData = Boolean(
    d?.summary?.salesWithOutTax != null ||
      d?.roAnalysis?.finalizeROs != null ||
      d?.labourProductivity?.effectiveLaborRate != null
  );

  return (
    <div data-testid="business-summary-screen">
      <ReportPageHeader title={t("title")} subtitle={t("subtitle")} />

      {!selectedShopId ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("noShop")}</p>
      ) : currentQ.isLoading ? (
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <KpiMetricSkeleton key={idx} />
          ))}
        </section>
      ) : currentQ.error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          <p>{t("error", { message: toError(currentQ.error)?.message ?? "Unknown error" })}</p>
          <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void currentQ.refetch()}>{t("retry")}</Button>
        </div>
      ) : !hasData ? (
        <div
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100"
          role="status"
        >
          {t("empty")}
        </div>
      ) : (
        <div className="space-y-6">
          <ReportHeadline
            {...generateHeadline(
              [
                {
                  label: t("salesWithTax"),
                  current: d?.summary?.salesWithOutTax,
                  prior: priorQ.data?.summary?.salesWithOutTax,
                  formattedCurrent: fmt$(d?.summary?.salesWithOutTax),
                },
                {
                  label: t("avgRoSales"),
                  current: d?.roAnalysis?.avgROSales,
                  prior: priorQ.data?.roAnalysis?.avgROSales,
                  formattedCurrent: fmt$(d?.roAnalysis?.avgROSales),
                  actionHint: "Review declined services for upsell opportunities.",
                },
                {
                  label: t("revenueCloseRatio"),
                  current: d?.summary?.revenueCloseRetio,
                  prior: priorQ.data?.summary?.revenueCloseRetio,
                  actionHint: "Check which estimates customers are declining.",
                },
              ],
              t("headlineFallback")
            )}
          />

          {anomalies.length > 0 ? (
            <section aria-label={t("insightsAria")} className="space-y-2">
              <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("insightsHeading")}</h2>
              <div className="space-y-2">
                {anomalies.map((a) => (
                  <InsightCard
                    key={a.kind}
                    severity={a.kind === "ar_balance_increase" ? "critical" : "warning"}
                    title={anomalyTitle(a, tAn, fmt$)}
                    details={anomalyDetail(a, fmt$)}
                    actions={anomalyAction(a)}
                  />
                ))}
              </div>
            </section>
          ) : null}

          {/* ── Summary ────────────────────────────────────── */}
          <Section title={t("sectionSummary")}>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Metric
                label={t("salesWithTax")}
                value={fmt$(d?.summary?.salesWithOutTax)}
                delta={pctDelta(d?.summary?.salesWithOutTax, priorQ.data?.summary?.salesWithOutTax)}
                priorLabel={priorLabel}
                priorValue={fmt$(priorQ.data?.summary?.salesWithOutTax)}
                helpText={t("helpSalesWithTax")}
              />
              <Metric
                label={t("missedRevenue")}
                value={fmt$(d?.summary?.missedRevenue)}
                delta={pctDelta(d?.summary?.missedRevenue, priorQ.data?.summary?.missedRevenue)}
                priorLabel={priorLabel}
                priorValue={fmt$(priorQ.data?.summary?.missedRevenue)}
                helpText={t("helpMissedRevenue")}
              />
              <Metric
                label={t("revenueCloseRatio")}
                value={fmtPct(d?.summary?.revenueCloseRetio)}
                delta={pctDelta(d?.summary?.revenueCloseRetio, priorQ.data?.summary?.revenueCloseRetio)}
                priorLabel={priorLabel}
                priorValue={fmtPct(priorQ.data?.summary?.revenueCloseRetio)}
                helpText={t("helpRevenueCloseRatio")}
              />
              <Metric
                label={t("hoursCloseRatio")}
                value={fmtPct(d?.summary?.hoursCloseRatio)}
                delta={pctDelta(d?.summary?.hoursCloseRatio, priorQ.data?.summary?.hoursCloseRatio)}
                priorLabel={priorLabel}
                priorValue={fmtPct(priorQ.data?.summary?.hoursCloseRatio)}
                helpText={t("helpHoursCloseRatio")}
              />
            </dl>
          </Section>

          {/* ── RO Analysis ────────────────────────────────── */}
          <Section title={t("sectionRo")}>
            {d?.roAnalysis?.finalizeROs != null ? (
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Based on {d.roAnalysis.finalizeROs} completed repair orders
              </p>
            ) : null}
            <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Metric
                label={t("finalizeRos")}
                value={String(d?.roAnalysis?.finalizeROs ?? "—")}
                delta={pctDelta(d?.roAnalysis?.finalizeROs, priorQ.data?.roAnalysis?.finalizeROs)}
                priorLabel={priorLabel}
                priorValue={String(priorQ.data?.roAnalysis?.finalizeROs ?? "—")}
                helpText={t("helpFinalizeRos")}
              />
              <Metric
                label={t("avgRoSales")}
                value={fmt$(d?.roAnalysis?.avgROSales)}
                delta={pctDelta(d?.roAnalysis?.avgROSales, priorQ.data?.roAnalysis?.avgROSales)}
                priorLabel={priorLabel}
                priorValue={fmt$(priorQ.data?.roAnalysis?.avgROSales)}
                helpText={t("helpAvgRoSales")}
              />
              <Metric
                label={t("avgRoProfit")}
                value={fmt$(d?.roAnalysis?.avgROProfit)}
                delta={pctDelta(d?.roAnalysis?.avgROProfit, priorQ.data?.roAnalysis?.avgROProfit)}
                priorLabel={priorLabel}
                priorValue={fmt$(priorQ.data?.roAnalysis?.avgROProfit)}
                helpText={t("helpAvgRoProfit")}
              />
              <Metric
                label={t("avgRoMargin")}
                value={fmtPctSimple(d?.roAnalysis?.avgROProfitMargin)}
                delta={pctDelta(d?.roAnalysis?.avgROProfitMargin, priorQ.data?.roAnalysis?.avgROProfitMargin)}
                priorLabel={priorLabel}
                priorValue={fmtPctSimple(priorQ.data?.roAnalysis?.avgROProfitMargin)}
                helpText={t("helpAvgRoMargin")}
              />
            </dl>
          </Section>

          {/* ── Labor Productivity ──────────────────────────── */}
          <Section title={t("sectionLabor")}>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Metric
                label={t("elr")}
                value={fmt$(d?.labourProductivity?.effectiveLaborRate)}
                delta={pctDelta(
                  d?.labourProductivity?.effectiveLaborRate,
                  priorQ.data?.labourProductivity?.effectiveLaborRate
                )}
                priorLabel={priorLabel}
                priorValue={fmt$(priorQ.data?.labourProductivity?.effectiveLaborRate)}
                helpText={t("helpElr")}
              />
              <Metric
                label={t("salesPerHour")}
                value={fmt$(d?.labourProductivity?.grossNetSalesPerHour)}
                delta={pctDelta(
                  d?.labourProductivity?.grossNetSalesPerHour,
                  priorQ.data?.labourProductivity?.grossNetSalesPerHour
                )}
                priorLabel={priorLabel}
                priorValue={fmt$(priorQ.data?.labourProductivity?.grossNetSalesPerHour)}
                helpText={t("helpSalesPerHour")}
              />
              <Metric
                label={t("gpPerHour")}
                value={fmt$(d?.labourProductivity?.grossprofitPerHour)}
                delta={pctDelta(
                  d?.labourProductivity?.grossprofitPerHour,
                  priorQ.data?.labourProductivity?.grossprofitPerHour
                )}
                priorLabel={priorLabel}
                priorValue={fmt$(priorQ.data?.labourProductivity?.grossprofitPerHour)}
                helpText={t("helpGpPerHour")}
              />
            </dl>
          </Section>

          {/* ── Sales & Taxes ──────────────────────────────── */}
          {d?.salesAndTaxes ? (
            <Section title={t("sectionSalesAndTaxes")}>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[500px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colCategory")}</th>
                      <th className="py-2 pr-2 text-right font-medium text-gray-600 dark:text-gray-300">{t("colNetSales")}</th>
                      <th className="py-2 pr-2 text-right font-medium text-gray-600 dark:text-gray-300">{t("colTaxes")}</th>
                      <th className="py-2 text-right font-medium text-gray-600 dark:text-gray-300">{t("colTotal")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {LINE_TYPE_KEYS.map((key) => {
                      const bucket: BusinessSummaryLineBucket | undefined =
                        d.salesAndTaxes?.[key as keyof typeof d.salesAndTaxes];
                      if (!bucket) return null;
                      return (
                        <tr key={key} className="border-b border-gray-100 dark:border-gray-800">
                          <td className="py-2 pr-2 capitalize text-gray-900 dark:text-gray-100">{t(`lineType.${key}`)}</td>
                          <td className="py-2 pr-2 text-right font-mono text-gray-800 dark:text-gray-100">{fmt$(bucket.netSales)}</td>
                          <td className="py-2 pr-2 text-right font-mono text-gray-800 dark:text-gray-100">{fmt$(bucket.taxes)}</td>
                          <td className="py-2 text-right font-mono text-gray-800 dark:text-gray-100">{fmt$(bucket.total)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Section>
          ) : null}

          {/* ── Profitability ──────────────────────────────── */}
          {d?.profitabilitySummary ? (
            <Section title={t("sectionProfitability")}>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colCategory")}</th>
                      <th className="py-2 pr-2 text-right font-medium text-gray-600 dark:text-gray-300">{t("colGrossProfit")}</th>
                      <th className="py-2 pr-2 text-right font-medium text-gray-600 dark:text-gray-300">{t("colCost")}</th>
                      <th className="py-2 text-right font-medium text-gray-600 dark:text-gray-300">{t("colMarginPct")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PROFIT_LINE_KEYS.map((key) => {
                      const line: BusinessSummaryProfitLine | undefined =
                        d.profitabilitySummary?.[key as keyof typeof d.profitabilitySummary];
                      if (!line) return null;
                      return (
                        <tr key={key} className="border-b border-gray-100 dark:border-gray-800">
                          <td className="py-2 pr-2 capitalize text-gray-900 dark:text-gray-100">{t(`lineType.${key}`)}</td>
                          <td className="py-2 pr-2 text-right font-mono text-gray-800 dark:text-gray-100">{fmt$(line.grossProfit)}</td>
                          <td className="py-2 pr-2 text-right font-mono text-gray-800 dark:text-gray-100">{fmt$(line.cost)}</td>
                          <td className="py-2 text-right font-mono text-gray-800 dark:text-gray-100">{fmtPctSimple(line.profitPercentage)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Section>
          ) : null}

          {/* ── Payment & AR ───────────────────────────────── */}
          {d?.paymentAndFinalizations ? (
            <PaymentSection data={d.paymentAndFinalizations} fmt$={fmt$} t={t} />
          ) : null}
        </div>
      )}
    </div>
  );
};

// ── Sub-components ───────────────────────────────────
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
      <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{title}</h2>
      {children}
    </section>
  );
}

function Metric({
  label,
  value,
  delta,
  priorLabel,
  priorValue,
  helpText,
}: {
  label: string;
  value: string;
  delta?: string | null;
  priorLabel?: string;
  priorValue?: string;
  helpText?: string;
}) {
  return (
    <KpiMetric
      label={label}
      value={value}
      delta={delta}
      priorLabel={priorLabel}
      priorValue={priorValue}
      helpText={helpText}
    />
  );
}

function anomalyTitle(
  a: { kind: string; detail: { current?: number; prior?: number } },
  tAn: (key: string, values?: Record<string, string | number | Date>) => string,
  fmt$: (n: number | undefined) => string
): string {
  switch (a.kind) {
    case "revenue_close_ratio_down":
      return tAn("revenueCloseRatioDown", { current: a.detail.current ?? 0, prior: a.detail.prior ?? 0 });
    case "hours_close_ratio_down":
      return tAn("hoursCloseRatioDown", { current: a.detail.current ?? 0, prior: a.detail.prior ?? 0 });
    case "aro_drop":
      return tAn("aroDrop", { current: fmt$(a.detail.current), prior: fmt$(a.detail.prior) });
    case "missed_revenue_high":
      return tAn("missedRevenueHigh");
    case "labor_margin_drop":
      return tAn("laborMarginDrop", { current: a.detail.current ?? 0, prior: a.detail.prior ?? 0 });
    case "car_count_drop":
      return tAn("carCountDrop", { current: a.detail.current ?? 0, prior: a.detail.prior ?? 0 });
    default:
      return tAn("arBalanceUp", { current: fmt$(a.detail.current), prior: fmt$(a.detail.prior) });
  }
}

function anomalyDetail(
  a: { kind: string; detail: { current?: number; prior?: number } },
  fmt$: (n: number | undefined) => string
): string[] {
  switch (a.kind) {
    case "aro_drop":
      return [`Now ${fmt$(a.detail.current)}, was ${fmt$(a.detail.prior)}.`, "Check for missing upsells."];
    case "missed_revenue_high":
      return [`${fmt$(a.detail.current)} in declined work.`, "Follow up with customers who said no."];
    case "ar_balance_increase":
      return [`AR grew from ${fmt$(a.detail.prior)} to ${fmt$(a.detail.current)}.`, "Review overdue invoices."];
    default:
      return [];
  }
}

function anomalyAction(a: { kind: string }): { label: string; href: string }[] {
  switch (a.kind) {
    case "aro_drop":
    case "missed_revenue_high":
      return [{ label: "View deferred services", href: "/reports/deferred-services" }];
    case "ar_balance_increase":
      return [{ label: "Outstanding invoices", href: "/reports/invoice-outstanding" }];
    case "car_count_drop":
      return [{ label: "View orders", href: "/reports/orders" }];
    case "labor_margin_drop":
      return [{ label: "View profitability", href: "/reports/profitability" }];
    default:
      return [];
  }
}

function PaymentSection({
  data,
  fmt$,
  t,
}: {
  data: Record<string, unknown>;
  fmt$: (n: number | undefined) => string;
  t: (key: string) => string;
}) {
  const starting = typeof data.startingBalance === "number" ? data.startingBalance : undefined;
  const ending = typeof data.endingBalance === "number" ? data.endingBalance : undefined;
  const net = typeof data.netMovmentInAR === "number" ? data.netMovmentInAR : undefined;

  return (
    <Section title={t("sectionPayments")}>
      <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Metric label={t("arStarting")} value={fmt$(starting)} helpText={t("helpArStarting")} />
        <Metric label={t("arEnding")} value={fmt$(ending)} helpText={t("helpArEnding")} />
        <Metric label={t("arNetMovement")} value={fmt$(net)} helpText={t("helpArNetMovement")} />
      </dl>
    </Section>
  );
}
