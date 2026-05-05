"use client";

import { Loader2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import { KpiMetric, KpiMetricSkeleton } from "@/shared/components/ui/kpi-metric";
import { Typography } from "@/shared/components/ui/typography";
import { YoyComparisonChart } from "@/shared/components/ui/yoy-comparison-chart";
import { YoyDeltaChart } from "@/shared/components/ui/yoy-delta-chart";
import { formatCurrency } from "@/shared/lib/format-currency";

import { useYoyReport } from "../hooks/use-yoy-report";
import { YoyControls } from "./yoy-controls";
import { YoyRawDataSection } from "./yoy-raw-data-section";

type YoyTab = "sales" | "cars" | "profit" | "tires";

// ── Component ────────────────────────────────────────
export const YearOverYearReportScreen = () => {
  const t = useTranslations("reports.yoy");
  const locale = useLocale();
  const [tab, setTab] = useState<YoyTab>("sales");

  const {
    granularity,
    fromIso,
    toIso,
    setRange,
    selectedShopId,
    locationLoading,
    buckets,
    salesChart,
    carChart,
    profitChart,
    tireChart,
    salesTotalCur,
    carsTotalCur,
    marginPctCur,
    marginPctPrior,
    isLoading,
    isFetching,
    isError,
    loadedCount,
    totalCount,
  } = useYoyReport();

  const currentYearLabel = useMemo(() => t("seriesCurrentYear"), [t]);
  const priorYearLabel = useMemo(() => t("seriesPriorYear"), [t]);

  const granularityBlurbLabel = useMemo(
    () => (granularity === "week" ? t("granularityBlurbWeek") : t("granularityBlurbMonth")),
    [granularity, t],
  );

  const tabBtn = (id: YoyTab, label: string) => (
    <button
      key={id}
      type="button"
      onClick={() => setTab(id)}
      className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
        tab === id
          ? "bg-teal-50 text-teal-800 ring-1 ring-teal-200 dark:bg-teal-900/30 dark:text-teal-100 dark:ring-teal-700/50"
          : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
      }`}
    >
      {label}
    </button>
  );

  const noCurrentData =
    !isLoading && loadedCount > 0 && salesTotalCur === 0 && carsTotalCur === 0;

  if (locationLoading) {
    return (
      <div data-testid="yoy-report-loading" className="space-y-6">
        <div>
          <Typography variant="h1">{t("title")}</Typography>
          <Typography variant="body" color="muted" className="mt-1">
            {t("subtitle")}
          </Typography>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <KpiMetricSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (!selectedShopId) {
    return (
      <div className="space-y-4">
        <div>
          <Typography variant="h1">{t("title")}</Typography>
          <Typography variant="body" color="muted" className="mt-1">
            {t("subtitle")}
          </Typography>
        </div>
        <Typography variant="body" color="muted">
          {t("pickShop")}
        </Typography>
      </div>
    );
  }

  return (
    <div data-testid="year-over-year-report-screen" className="space-y-6">
      <div>
        <Typography variant="h1">{t("title")}</Typography>
        <Typography variant="body" color="muted" className="mt-1">
          {t("subtitle")}
        </Typography>
      </div>

      <YoyControls
        granularity={granularity}
        fromIso={fromIso}
        toIso={toIso}
        onRangeChange={setRange}
      />

      <div className="flex items-center justify-between">
        {buckets.length > 0 ? (
          <Typography variant="caption" color="muted">
            {t("comparingBlurb", {
              count: buckets.length,
              granularityLabel: granularityBlurbLabel,
            })}
          </Typography>
        ) : (
          <span />
        )}

        {isFetching && !isLoading ? (
          <span className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
            <Loader2 className="h-3 w-3 animate-spin" strokeWidth={1.5} />
            {t("loadingProgress", { loaded: loadedCount, total: totalCount })}
          </span>
        ) : null}
      </div>

      {isError ? (
        <Typography variant="body" color="muted" role="alert">
          {t("loadError")}
        </Typography>
      ) : null}

      {noCurrentData ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-800/40 dark:bg-amber-900/20">
          <Typography variant="bodyMedium" color="warning">
            {t("noCurrentDataTitle")}
          </Typography>
          <Typography variant="caption" color="muted" className="mt-1 block">
            {t("noCurrentDataHint")}
          </Typography>
        </div>
      ) : null}

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#243044] dark:bg-[#111827]">
        <div className="mb-3 flex items-center justify-between">
          <Typography variant="h3">{t("chartSectionTitle")}</Typography>
          {isFetching && !isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin text-slate-400" strokeWidth={1.5} aria-hidden />
          ) : null}
        </div>
        <div className="mb-4 flex flex-wrap gap-2 rounded-full border border-slate-200 bg-slate-50 p-1 dark:border-[#243044] dark:bg-[#0C1222]">
          {tabBtn("sales", t("tabSales"))}
          {tabBtn("cars", t("tabCars"))}
          {tabBtn("profit", t("tabProfit"))}
          {tabBtn("tires", t("tabTires"))}
        </div>

        {isLoading ? (
          <div className="flex h-48 items-center justify-center gap-2 text-sm text-slate-400 dark:text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
            {t("loading")}
          </div>
        ) : tab === "sales" ? (
          <>
            <YoyComparisonChart
              currentData={salesChart.current}
              priorData={salesChart.prior}
              periodPairLabels={salesChart.periodPairLabels}
              currentLabel={currentYearLabel}
              priorLabel={priorYearLabel}
              metricDescription={t("chartAriaSales")}
              valueFormatter={(n) => formatCurrency(n, locale)}
            />
            <div className="mt-6 border-t border-slate-100 pt-5 dark:border-[#1A2234]">
              <YoyDeltaChart
                currentData={salesChart.current}
                priorData={salesChart.prior}
                labels={salesChart.periodPairLabels.map((p) => p.current)}
                currentLabel={currentYearLabel}
                priorLabel={priorYearLabel}
                valueFormatter={(n) => formatCurrency(n, locale)}
              />
            </div>
          </>
        ) : tab === "cars" ? (
          <>
            <YoyComparisonChart
              currentData={carChart.current}
              priorData={carChart.prior}
              periodPairLabels={carChart.periodPairLabels}
              currentLabel={currentYearLabel}
              priorLabel={priorYearLabel}
              metricDescription={t("chartAriaCars")}
              valueFormatter={(n) =>
                new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(n)
              }
            />
            <div className="mt-6 border-t border-slate-100 pt-5 dark:border-[#1A2234]">
              <YoyDeltaChart
                currentData={carChart.current}
                priorData={carChart.prior}
                labels={carChart.periodPairLabels.map((p) => p.current)}
                currentLabel={currentYearLabel}
                priorLabel={priorYearLabel}
                valueFormatter={(n) =>
                  new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(n)
                }
              />
            </div>
          </>
        ) : tab === "profit" ? (
          <>
            <YoyComparisonChart
              currentData={profitChart.current}
              priorData={profitChart.prior}
              periodPairLabels={profitChart.periodPairLabels}
              currentLabel={currentYearLabel}
              priorLabel={priorYearLabel}
              metricDescription={t("chartAriaProfit")}
              valueFormatter={(n) => formatCurrency(n, locale)}
            />
            <div className="mt-6 border-t border-slate-100 pt-5 dark:border-[#1A2234]">
              <YoyDeltaChart
                currentData={profitChart.current}
                priorData={profitChart.prior}
                labels={profitChart.periodPairLabels.map((p) => p.current)}
                currentLabel={currentYearLabel}
                priorLabel={priorYearLabel}
                valueFormatter={(n) => formatCurrency(n, locale)}
              />
            </div>
          </>
        ) : (
          <>
            <YoyComparisonChart
              currentData={tireChart.current}
              priorData={tireChart.prior}
              periodPairLabels={tireChart.periodPairLabels}
              currentLabel={currentYearLabel}
              priorLabel={priorYearLabel}
              metricDescription={t("chartAriaTires")}
              valueFormatter={(n) => formatCurrency(n, locale)}
            />
            <div className="mt-6 border-t border-slate-100 pt-5 dark:border-[#1A2234]">
              <YoyDeltaChart
                currentData={tireChart.current}
                priorData={tireChart.prior}
                labels={tireChart.periodPairLabels.map((p) => p.current)}
                currentLabel={currentYearLabel}
                priorLabel={priorYearLabel}
                valueFormatter={(n) => formatCurrency(n, locale)}
              />
            </div>
          </>
        )}

        {tab === "profit" && !isLoading ? (
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <KpiMetric
              label={t("kpiMarginPct")}
              value={marginPctCur != null ? `${Math.round(marginPctCur * 10) / 10}%` : "—"}
              priorLabel={priorYearLabel}
              priorValue={
                marginPctPrior != null ? `${Math.round(marginPctPrior * 10) / 10}%` : "—"
              }
              helpText={t("helpMarginPct")}
            />
          </div>
        ) : null}
      </section>

      {!isLoading ? (
        <YoyRawDataSection
          sales={salesChart}
          cars={carChart}
          profit={profitChart}
          tires={tireChart}
        />
      ) : null}
    </div>
  );
};
