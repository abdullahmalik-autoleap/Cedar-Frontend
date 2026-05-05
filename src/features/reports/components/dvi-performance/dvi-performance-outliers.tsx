"use client"; // Client: useTranslations

import { TrendingUp, TrendingDown } from "lucide-react";
import { useTranslations } from "next-intl";

import type { DviPerformanceOutlier } from "../../types/api-report-types";

interface DviPerformanceOutliersProps {
  outliers: DviPerformanceOutlier[];
}

export const DviPerformanceOutliers = ({ outliers }: DviPerformanceOutliersProps) => {
  const t = useTranslations("reports.dviPerformance");

  if (outliers.length === 0) return null;

  const highRec = outliers.filter((o) => o.kind === "high_recommendation");
  const lowComp = outliers.filter((o) => o.kind === "low_completion");

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {highRec.length > 0 ? (
        <div className="rounded-xl border border-red-200 bg-white p-4 shadow-sm dark:border-red-900/30 dark:bg-[#111827]">
          <div className="mb-3 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-red-600 dark:text-red-400" strokeWidth={1.5} />
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              {t("outliersHighRecTitle")}
            </h3>
          </div>
          <ul className="space-y-2">
            {highRec.slice(0, 6).map((o) => (
              <li
                key={o.itemId}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-700 dark:text-slate-200">
                    {o.itemName}
                  </p>
                  <p className="text-slate-400 dark:text-slate-500">{o.categoryName}</p>
                </div>
                <span className="shrink-0 font-mono font-semibold text-red-700 dark:text-red-400">
                  {o.recommendationRate.toFixed(1)}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {lowComp.length > 0 ? (
        <div className="rounded-xl border border-amber-200 bg-white p-4 shadow-sm dark:border-amber-900/30 dark:bg-[#111827]">
          <div className="mb-3 flex items-center gap-2">
            <TrendingDown className="h-4 w-4 text-amber-600 dark:text-amber-400" strokeWidth={1.5} />
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              {t("outliersLowCompTitle")}
            </h3>
          </div>
          <ul className="space-y-2">
            {lowComp.slice(0, 6).map((o) => (
              <li
                key={o.itemId}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-700 dark:text-slate-200">
                    {o.itemName}
                  </p>
                  <p className="text-slate-400 dark:text-slate-500">{o.categoryName}</p>
                </div>
                <span className="shrink-0 font-mono font-semibold text-amber-700 dark:text-amber-400">
                  {o.checkedCount.toLocaleString()} {t("outliersCheckedSuffix")}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
};
