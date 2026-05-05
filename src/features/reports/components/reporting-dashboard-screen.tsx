"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useMemo } from "react";
import { useSearchParams } from "next/navigation";

import { formatDashboardCurrency } from "@/features/dashboard/lib/dashboard-formatters";
import { KpiMetric, KpiMetricSkeleton } from "@/shared/components/ui/kpi-metric";
import type { KpiMetricStatus } from "@/shared/components/ui/kpi-metric";
import { InsightCard } from "@/shared/components/ui/insight-card";

import { useReportingDashboard } from "../hooks/use-reporting-dashboard";
import { collectBusinessSummaryAnomalies } from "../lib/report-anomalies";
import type { BusinessSummaryAnomaly } from "../lib/report-anomalies";
import { generateHeadline } from "../lib/report-headline";
import { ReportHeadline } from "./report-headline";
import { ReportPageHeader } from "./report-page-header";

export const ReportingDashboardScreen = () => {
  const t = useTranslations("reports.dashboard");
  const locale = useLocale();
  const searchParams = useSearchParams();
  const { selectedShopId, locationLoading, businessQ, priorBusinessQ, keyIndicatorsQ, salesTrendQ, profitabilityQ } =
    useReportingDashboard();

  const summary = businessQ.data?.summary;
  const roAnalysis = businessQ.data?.roAnalysis;
  const labor = businessQ.data?.labourProductivity;
  const margins = profitabilityQ.data?.queryMargin;
  const roCount = roAnalysis?.finalizeROs;

  const anomalies = useMemo(
    () => (businessQ.data ? collectBusinessSummaryAnomalies(businessQ.data, priorBusinessQ.data) : []),
    [businessQ.data, priorBusinessQ.data]
  );

  const kpis = useMemo(() => {
    const carCountKpi = keyIndicatorsQ.data?.find((item) => item.title.toLowerCase().includes("car"));
    const salesDelta = pctDeltaNum(summary?.salesWithOutTax, priorBusinessQ.data?.summary?.salesWithOutTax);
    const aroDelta = pctDeltaNum(roAnalysis?.avgROSales, priorBusinessQ.data?.roAnalysis?.avgROSales);
    const closeDelta = pctDeltaNum(summary?.revenueCloseRetio, priorBusinessQ.data?.summary?.revenueCloseRetio);
    const laborDelta = pctDeltaNum(labor?.effectiveLaborRate, priorBusinessQ.data?.labourProductivity?.effectiveLaborRate);

    return [
      {
        label: t("kpiTotalSales"),
        value: formatCurrency(summary?.salesWithOutTax, locale),
        delta: formatDeltaStr(salesDelta),
        status: deltaToStatus(salesDelta),
        helpText: t("helpTotalSales"),
        href: withQuery("/reports/sales", searchParams),
      },
      {
        label: t("kpiCarsServiced"),
        value: formatNumber(carCountKpi?.value, locale),
        delta: carCountKpi?.perc?.value != null ? formatDelta(carCountKpi.perc.value) : null,
        status: deltaToStatus(carCountKpi?.perc?.value ?? null),
        helpText: t("helpCarsServiced"),
        href: withQuery("/reports/orders", searchParams),
      },
      {
        label: t("kpiAvgTicket"),
        value: formatCurrency(roAnalysis?.avgROSales, locale),
        delta: formatDeltaStr(aroDelta),
        status: deltaToStatus(aroDelta),
        helpText: t("helpAvgTicket"),
        href: withQuery("/reports/business-summary", searchParams),
        sampleSize: roCount != null ? t("roCount", { count: roCount }) : undefined,
      },
      {
        label: t("kpiMargin"),
        value: formatPercent(margins?.totalMargin),
        delta: null as string | null,
        status: undefined as KpiMetricStatus | undefined,
        helpText: t("helpMargin"),
        href: withQuery("/reports/profitability", searchParams),
      },
      {
        label: t("kpiCloseRate"),
        value: formatRate(summary?.revenueCloseRetio),
        delta: formatDeltaStr(closeDelta),
        status: deltaToStatus(closeDelta),
        helpText: t("helpCloseRate"),
        href: withQuery("/reports/close-of-day", searchParams),
      },
      {
        label: t("kpiLaborRate"),
        value: formatCurrency(labor?.effectiveLaborRate, locale),
        delta: formatDeltaStr(laborDelta),
        status: deltaToStatus(laborDelta),
        helpText: t("helpLaborRate"),
        href: withQuery("/reports/tech-time", searchParams),
      },
    ];
  }, [keyIndicatorsQ.data, locale, summary, roAnalysis, margins, labor, priorBusinessQ.data, searchParams, t, roCount]);

  const headline = useMemo(
    () =>
      generateHeadline(
        [
          {
            label: t("kpiTotalSales"),
            current: summary?.salesWithOutTax,
            prior: priorBusinessQ.data?.summary?.salesWithOutTax,
            formattedCurrent: formatCurrency(summary?.salesWithOutTax, locale),
          },
          {
            label: t("kpiAvgTicket"),
            current: roAnalysis?.avgROSales,
            prior: priorBusinessQ.data?.roAnalysis?.avgROSales,
            formattedCurrent: formatCurrency(roAnalysis?.avgROSales, locale),
            actionHint: "Review declined services for upsell opportunities.",
          },
          {
            label: t("kpiCloseRate"),
            current: summary?.revenueCloseRetio,
            prior: priorBusinessQ.data?.summary?.revenueCloseRetio,
            actionHint: "Check which estimates customers are declining.",
          },
        ],
        t("headlineFallback")
      ),
    [priorBusinessQ.data, roAnalysis?.avgROSales, summary?.revenueCloseRetio, summary?.salesWithOutTax, locale, t]
  );

  const isLoading = locationLoading || businessQ.isLoading || keyIndicatorsQ.isLoading || profitabilityQ.isLoading;

  return (
    <div data-testid="reporting-dashboard-screen" className="space-y-6">
      <ReportPageHeader title={t("title")} subtitle={t("subtitle")} />

      {locationLoading ? (
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <KpiMetricSkeleton key={idx} />
          ))}
        </section>
      ) : !selectedShopId ? <p className="text-sm text-gray-500 dark:text-gray-400">{t("pickShop")}</p> : null}

      {selectedShopId && !locationLoading ? (
        <>
          <ReportHeadline primary={headline.primary} secondary={headline.secondary} />

          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {isLoading
              ? Array.from({ length: 6 }).map((_, idx) => <KpiMetricSkeleton key={idx} />)
              : kpis.map((kpi) => (
                  <KpiMetric
                    key={kpi.label}
                    label={kpi.label}
                    value={kpi.value}
                    delta={kpi.delta}
                    status={kpi.status}
                    helpText={kpi.helpText}
                    href={kpi.href}
                    priorLabel={t("priorPeriod")}
                    priorValue={"sampleSize" in kpi && kpi.sampleSize ? kpi.sampleSize : undefined}
                  />
                ))}
          </section>

          {anomalies.length ? (
            <section className="space-y-2">
              <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("alertsHeading")}</h2>
              <div className="space-y-2">
                {anomalies.map((anomaly) => (
                  <InsightCard
                    key={anomaly.kind}
                    severity={anomalySeverity(anomaly)}
                    title={mapAnomalyTitle(anomaly.kind, t)}
                    details={anomalyDetails(anomaly, locale)}
                    actions={anomalyActions(anomaly, searchParams)}
                  />
                ))}
              </div>
            </section>
          ) : null}

          <section className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
              <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("trendHeading")}</h2>
              <RevenueMiniChart points={salesTrendQ.data?.data ?? []} locale={locale} />
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
              <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("marginHeading")}</h2>
              <dl className="mt-3 grid gap-3 sm:grid-cols-3">
                <KpiMetric
                  label={t("marginGross")}
                  value={formatPercent(margins?.totalMargin)}
                  helpText={t("helpMarginGross")}
                />
                <KpiMetric
                  label={t("marginParts")}
                  value={formatPercent(margins?.partMargin)}
                  helpText={t("helpMarginParts")}
                />
                <KpiMetric
                  label={t("marginLabor")}
                  value={formatPercent(margins?.laborMargin)}
                  helpText={t("helpMarginLabor")}
                />
              </dl>
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("quickActionsHeading")}</h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { href: "/reports/business-summary", label: t("quickBusinessSummary") },
                { href: "/reports/sales", label: t("quickSales") },
                { href: "/reports/profitability", label: t("quickProfitability") },
                { href: "/reports/close-of-day", label: t("quickCloseDay") },
                { href: "/reports/tech-time", label: t("quickTechTime") },
                { href: "/reports/orders", label: t("quickOrders") },
                { href: "/reports/year-over-year", label: t("quickYoy") },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={withQuery(item.href, searchParams)}
                    className="flex items-center justify-between rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-slate-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                  >
                    {item.label}
                    <ArrowRight className="h-3.5 w-3.5 text-gray-400" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : null}
    </div>
  );
};

// ── Mini chart with direct labels (Tufte: maximize data-ink) ───────────
function RevenueMiniChart({ points, locale }: { points: number[]; locale: string }) {
  if (!points.length) {
    return <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">No trend data.</p>;
  }
  const max = Math.max(...points);
  const min = Math.min(...points);
  const spread = max - min || 1;
  const step = points.length > 1 ? 100 / (points.length - 1) : 100;
  const path = points
    .map((point, index) => {
      const x = index * step;
      const y = 90 - ((point - min) / spread) * 80;
      return `${x},${y}`;
    })
    .join(" ");

  const lastY = 90 - ((points[points.length - 1]! - min) / spread) * 80;
  const fmtCompact = (n: number) =>
    new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 }).format(n);

  return (
    <svg viewBox="0 0 110 100" className="mt-3 h-32 w-full" role="img" aria-label="Revenue trend line chart">
      <polyline fill="none" stroke="currentColor" strokeWidth="1.5" points={path} className="text-teal-600" />
      <circle cx={100} cy={lastY} r="2.5" className="fill-teal-600" />
      <text x="104" y={lastY + 1} className="fill-gray-500 text-[7px]" dominantBaseline="middle">
        {fmtCompact(points[points.length - 1]!)}
      </text>
      <text x="0" y="98" className="fill-gray-400 text-[6px]">{fmtCompact(min)}</text>
      <text x="0" y="8" className="fill-gray-400 text-[6px]">{fmtCompact(max)}</text>
    </svg>
  );
}

// ── Formatters ────────────────────────────────────────
function formatCurrency(value: number | undefined, locale: string): string {
  if (value == null || Number.isNaN(value)) return "—";
  return formatDashboardCurrency(value, locale);
}

function formatNumber(value: number | undefined, locale: string): string {
  if (value == null || Number.isNaN(value)) return "—";
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(value);
}

function formatPercent(value: number | undefined): string {
  if (value == null || Number.isNaN(value)) return "—";
  return `${Math.round(value * 10) / 10}%`;
}

function formatRate(value: number | undefined): string {
  if (value == null || Number.isNaN(value)) return "—";
  return `${Math.round(value * 1000) / 10}%`;
}

function formatDelta(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return `${rounded > 0 ? "+" : ""}${rounded}%`;
}

function pctDeltaNum(current: number | undefined, prior: number | undefined): number | null {
  if (current == null || prior == null || prior === 0) return null;
  return ((current - prior) / Math.abs(prior)) * 100;
}

function formatDeltaStr(delta: number | null): string | null {
  if (delta == null) return null;
  return formatDelta(delta);
}

/** Map a numeric delta to a semantic status for the KPI card (Section 3 of the rule) */
function deltaToStatus(delta: number | null): KpiMetricStatus | undefined {
  if (delta == null) return undefined;
  if (delta >= 2) return "good";
  if (delta <= -5) return "problem";
  if (delta < 0) return "caution";
  return undefined;
}

function withQuery(path: string, searchParams: { toString: () => string }): string {
  const query = searchParams.toString();
  return query ? `${path}?${query}` : path;
}

// ── Anomaly helpers (Section 9a — actionable InsightCards) ─────────────
function anomalySeverity(anomaly: BusinessSummaryAnomaly): "info" | "warning" | "critical" {
  if (anomaly.kind === "ar_balance_increase") return "critical";
  if (anomaly.kind === "car_count_drop" || anomaly.kind === "aro_drop") return "warning";
  return "warning";
}

function anomalyDetails(anomaly: BusinessSummaryAnomaly, locale: string): string[] {
  const fmtNum = (n: number | undefined) =>
    n != null ? new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(n) : "—";
  const fmtCur = (n: number | undefined) =>
    n != null ? formatDashboardCurrency(n, locale) : "—";

  switch (anomaly.kind) {
    case "aro_drop":
      return [
        `Current average: ${fmtCur(anomaly.detail.current)}`,
        `Prior period: ${fmtCur(anomaly.detail.prior)}`,
        "Check for missing upsells or smaller jobs in the mix.",
      ];
    case "missed_revenue_high":
      return [
        `${fmtCur(anomaly.detail.current)} in declined services`,
        "Follow up with customers who said no to recommended work.",
      ];
    case "ar_balance_increase":
      return [
        `AR grew from ${fmtCur(anomaly.detail.prior)} to ${fmtCur(anomaly.detail.current)}`,
        "Review overdue invoices and consider follow-up calls.",
      ];
    case "car_count_drop":
      return [
        `Now: ${fmtNum(anomaly.detail.current)} cars — was ${fmtNum(anomaly.detail.prior)}`,
        "Check appointment bookings and no-show rates.",
      ];
    case "labor_margin_drop":
      return [
        `Margin now: ${fmtNum(anomaly.detail.current)}% — was ${fmtNum(anomaly.detail.prior)}%`,
        "Review labor rates and tech efficiency.",
      ];
    case "revenue_close_ratio_down":
      return [
        `Approval rate now: ${fmtNum(anomaly.detail.current)} — was ${fmtNum(anomaly.detail.prior)}`,
        "More estimates are being declined. Review pricing and communication.",
      ];
    default:
      return [];
  }
}

function anomalyActions(
  anomaly: BusinessSummaryAnomaly,
  searchParams: { toString: () => string }
): { label: string; href: string }[] {
  const q = searchParams.toString();
  const link = (path: string) => (q ? `${path}?${q}` : path);

  switch (anomaly.kind) {
    case "aro_drop":
    case "missed_revenue_high":
      return [{ label: "View declined services", href: link("/reports/deferred-services") }];
    case "ar_balance_increase":
      return [{ label: "View outstanding invoices", href: link("/reports/invoice-outstanding") }];
    case "car_count_drop":
      return [{ label: "View orders", href: link("/reports/orders") }];
    case "labor_margin_drop":
      return [{ label: "View profitability", href: link("/reports/profitability") }];
    case "revenue_close_ratio_down":
      return [{ label: "View close of day", href: link("/reports/close-of-day") }];
    default:
      return [];
  }
}

function mapAnomalyTitle(kind: string, t: (key: string) => string) {
  switch (kind) {
    case "revenue_close_ratio_down":
      return t("anomalyRevenueCloseRatio");
    case "hours_close_ratio_down":
      return t("anomalyHoursCloseRatio");
    case "ar_balance_increase":
      return t("anomalyArBalance");
    case "aro_drop":
      return t("anomalyAroDrop");
    case "missed_revenue_high":
      return t("anomalyMissedRevenue");
    case "labor_margin_drop":
      return t("anomalyLaborMargin");
    case "car_count_drop":
      return t("anomalyCarCount");
    default:
      return t("anomalyGeneric");
  }
}
