"use client";

import { useLocale, useTranslations } from "next-intl";

import { formatKpiPrimaryValue } from "@/features/dashboard/lib/dashboard-formatters";

import { PulseKpiMetric, PulseKpiSkeleton } from "./pulse-kpi-metric";

import { useTodaysPulse } from "../hooks/use-todays-pulse";

const toPercentLabel = (value: number | null) => {
  if (value == null || Number.isNaN(value)) return "—";
  return `${Math.round(value * 10) / 10}%`;
};
const pctDelta = (current: number | undefined, prior: number | undefined) => {
  if (current == null || prior == null || prior === 0) return null;
  return ((current - prior) / Math.abs(prior)) * 100;
};
const pointDelta = (current: number | null, prior: number | null) => {
  if (current == null || prior == null) return null;
  return current - prior;
};
const formatDelta = (value: number | null) => {
  if (value == null || Number.isNaN(value)) return null;
  const rounded = Math.round(value * 10) / 10;
  return `${rounded > 0 ? "+" : ""}${rounded}%`;
};

export const TodaysPulse = () => {
  const t = useTranslations("commandCenter");
  const locale = useLocale();
  const pulse = useTodaysPulse();
  const revenueDelta = pctDelta(pulse.data.revenue?.value, pulse.priorData.revenue?.value);
  const avgTicketDelta = pctDelta(pulse.data.avgTicket?.value, pulse.priorData.avgTicket?.value);
  const marginDelta = pointDelta(pulse.data.grossMarginPercent, pulse.priorData.grossMarginPercent);
  const carsServicedDelta = pulse.data.carsServiced?.perc?.value ?? null;

  if (pulse.isLoading) {
    return (
      <section className="rounded-lg border border-slate-200 bg-white dark:border-[#243044] dark:bg-[#111827]">
        <div className="px-4 pt-4 pb-2">
          <div className="h-4 w-36 animate-pulse rounded bg-slate-200 dark:bg-[#1A2234]" />
        </div>
        <div className="grid grid-cols-1 divide-slate-200 dark:divide-[#243044] sm:grid-cols-2 sm:divide-x lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <PulseKpiSkeleton key={index} />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white dark:border-[#243044] dark:bg-[#111827]">
      <div className="flex items-center gap-2 px-4 pt-3 pb-1">
        <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">{t("pulse.heading")}</h2>
        {pulse.isFetching ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />
            {t("pulse.liveLabel")}
          </span>
        ) : null}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <PulseKpiMetric
          label={t("pulse.revenue")}
          value={pulse.data.revenue ? formatKpiPrimaryValue(pulse.data.revenue, locale) : "—"}
          delta={formatDelta(revenueDelta)}
          deltaHelpText={t("pulse.deltaRevenue")}
          helpText={t("pulse.helpRevenue")}
          href="/reports/sales"
        />
        <PulseDividerCell>
          <PulseKpiMetric
            label={t("pulse.carsServiced")}
            value={pulse.data.carsServiced ? formatKpiPrimaryValue(pulse.data.carsServiced, locale) : "—"}
            delta={formatDelta(carsServicedDelta)}
            deltaHelpText={t("pulse.deltaCarsServiced")}
            helpText={t("pulse.helpCarsServiced")}
            href="/reports/orders"
          />
        </PulseDividerCell>
        <PulseDividerCell hideBelow="lg">
          <PulseKpiMetric
            label={t("pulse.avgTicket")}
            value={pulse.data.avgTicket ? formatKpiPrimaryValue(pulse.data.avgTicket, locale) : "—"}
            delta={formatDelta(avgTicketDelta)}
            deltaHelpText={t("pulse.deltaAvgTicket")}
            helpText={t("pulse.helpAvgTicket")}
            href="/reports/business-summary"
          />
        </PulseDividerCell>
        <PulseDividerCell>
          <PulseKpiMetric
            label={t("pulse.grossMargin")}
            value={toPercentLabel(pulse.data.grossMarginPercent)}
            delta={formatDelta(marginDelta)}
            deltaHelpText={t("pulse.deltaGrossMargin")}
            helpText={t("pulse.helpGrossMargin")}
            href="/reports/profitability"
          />
        </PulseDividerCell>
      </div>
    </section>
  );
};

function PulseDividerCell({ children, hideBelow }: { children: React.ReactNode; hideBelow?: "sm" | "lg" }) {
  const visClass = hideBelow === "lg"
    ? "hidden lg:flex"
    : "hidden sm:flex";
  return (
    <div className={`${visClass} flex-row items-stretch`}>
      <div className="flex items-center py-3">
        <div className="h-full w-px bg-slate-200 dark:bg-[#243044]" />
      </div>
      <div className="flex-1">{children}</div>
    </div>
  );
}
