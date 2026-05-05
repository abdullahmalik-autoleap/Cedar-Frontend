"use client"; // Client: useTranslations

import { TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";

import type { DviPerformanceDataQuality } from "../../types/api-report-types";

interface DviPerformanceDataQualityCardProps {
  dataQuality: DviPerformanceDataQuality;
}

export const DviPerformanceDataQualityCard = ({
  dataQuality,
}: DviPerformanceDataQualityCardProps) => {
  const t = useTranslations("reports.dviPerformance");

  const hasIssues =
    dataQuality.unassignedCount > 0 ||
    dataQuality.lowSampleItemIds.length > 0 ||
    dataQuality.hasGaps;

  if (!hasIssues) return null;

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800/30 dark:bg-amber-950/20">
      <div className="mb-2 flex items-center gap-2">
        <TriangleAlert className="h-4 w-4 text-amber-600 dark:text-amber-400" strokeWidth={1.5} />
        <h3 className="text-sm font-semibold text-amber-800 dark:text-amber-300">
          {t("dataQualityTitle")}
        </h3>
      </div>
      <ul className="space-y-1 text-xs text-amber-700 dark:text-amber-400">
        {dataQuality.unassignedCount > 0 ? (
          <li>
            {t("dataQualityUnassigned", { count: dataQuality.unassignedCount })}
          </li>
        ) : null}
        {dataQuality.lowSampleItemIds.length > 0 ? (
          <li>
            {t("dataQualityLowSample", { count: dataQuality.lowSampleItemIds.length })}
          </li>
        ) : null}
        {dataQuality.hasGaps ? <li>{t("dataQualityGaps")}</li> : null}
      </ul>
    </div>
  );
};
