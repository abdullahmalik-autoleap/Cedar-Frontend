"use client"; // Client: uses useTranslations

import { ClipboardCheck, Car, ShieldCheck, AlertTriangle, CheckCircle2 } from "lucide-react";
import { useTranslations } from "next-intl";

import type { DviPerformanceSummary } from "../../types/api-report-types";
import { KpiMetricSkeleton } from "@/shared/components/ui/kpi-metric";

interface DviPerformanceKpisProps {
  summary: DviPerformanceSummary | null;
  isLoading: boolean;
}

interface KpiCardProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  hint?: string;
  highlight?: "positive" | "warning" | "neutral";
}

const KpiCard = ({ label, value, icon, hint, highlight }: KpiCardProps) => {
  const highlightClass =
    highlight === "positive"
      ? "border-teal-200 bg-teal-50 dark:border-teal-800/40 dark:bg-teal-950/20"
      : highlight === "warning"
        ? "border-amber-200 bg-amber-50 dark:border-amber-800/40 dark:bg-amber-950/20"
        : "border-slate-200 bg-white dark:border-[#243044] dark:bg-[#111827]";

  return (
    <div
      className={`flex flex-col gap-2 rounded-xl border p-4 shadow-sm ${highlightClass}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {label}
        </span>
        <span className="text-slate-400 dark:text-slate-500">{icon}</span>
      </div>
      <span className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-100">
        {value}
      </span>
      {hint ? (
        <span className="text-xs text-slate-500 dark:text-slate-400">{hint}</span>
      ) : null}
    </div>
  );
};

export const DviPerformanceKpis = ({ summary, isLoading }: DviPerformanceKpisProps) => {
  const t = useTranslations("reports.dviPerformance");

  if (isLoading) {
    return (
      <section
        aria-label={t("kpiSectionAria")}
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
      >
        {Array.from({ length: 5 }).map((_, idx) => (
          <KpiMetricSkeleton key={idx} />
        ))}
      </section>
    );
  }

  if (!summary) return null;

  const coverageHighlight =
    summary.coveragePercentage >= 80
      ? "positive"
      : summary.coveragePercentage >= 50
        ? "warning"
        : ("neutral" as const);

  return (
    <section
      aria-label={t("kpiSectionAria")}
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
    >
      <KpiCard
        label={t("kpiTotalInspections")}
        value={summary.totalInspections.toLocaleString()}
        icon={<ClipboardCheck className="h-4 w-4" strokeWidth={1.5} />}
        hint={t("kpiTotalInspectionsHint", { total: summary.totalRos })}
      />
      <KpiCard
        label={t("kpiCoverage")}
        value={`${summary.coveragePercentage.toFixed(1)}%`}
        icon={<Car className="h-4 w-4" strokeWidth={1.5} />}
        hint={t("kpiCoverageHint", {
          with: summary.roWithInspectionCount,
          without: summary.roWithoutInspectionCount,
        })}
        highlight={coverageHighlight}
      />
      <KpiCard
        label={t("kpiItemsChecked")}
        value={summary.totalItemsChecked.toLocaleString()}
        icon={<CheckCircle2 className="h-4 w-4" strokeWidth={1.5} />}
      />
      <KpiCard
        label={t("kpiItemsRecommended")}
        value={summary.totalItemsRecommended.toLocaleString()}
        icon={<AlertTriangle className="h-4 w-4" strokeWidth={1.5} />}
        hint={t("kpiItemsRecommendedHint")}
      />
      <KpiCard
        label={t("kpiRecommendationRate")}
        value={`${summary.overallRecommendationRate.toFixed(1)}%`}
        icon={<ShieldCheck className="h-4 w-4" strokeWidth={1.5} />}
        hint={t("kpiRecommendationRateHint")}
        highlight={
          summary.overallRecommendationRate >= 20 ? "positive" : "neutral"
        }
      />
    </section>
  );
};
