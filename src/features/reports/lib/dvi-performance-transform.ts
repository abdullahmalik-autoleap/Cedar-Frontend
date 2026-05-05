import type {
  DviAggregateResponse,
  DviPerformanceMechanic,
  DviPerformanceSummary,
} from "../types/api-report-types";

function asNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

/** Converts the aggregate inspection dashboard response into a DviPerformanceSummary.
 *  Used as a fallback when the full heatmap BFF endpoint is not available. */
export function buildSummaryFromAggregate(data: DviAggregateResponse): DviPerformanceSummary {
  const chart = data.chart ?? {};
  const totalRos = asNumber(chart.totalRos);
  const roWithInspectionCount = asNumber(chart.roWithInspectionCount);
  const roWithoutInspectionCount = asNumber(chart.roWithoutInspectionCount);
  const coveragePercentage = totalRos > 0
    ? Math.round((roWithInspectionCount / totalRos) * 1000) / 10
    : 0;

  const techEntries = data.techWithInspection ?? [];
  const totalItemsRecommended = techEntries.reduce((sum, t) => sum + asNumber(t.findings), 0);
  const totalItemsChecked = techEntries.reduce((sum, t) => sum + asNumber(t.totalInspections), 0);
  const overallRecommendationRate =
    totalItemsChecked > 0
      ? Math.round((totalItemsRecommended / totalItemsChecked) * 1000) / 10
      : 0;

  return {
    totalInspections: roWithInspectionCount,
    totalRos,
    roWithInspectionCount,
    roWithoutInspectionCount,
    coveragePercentage,
    totalItemsChecked,
    totalItemsRecommended,
    overallRecommendationRate,
  };
}

/** Converts tech rollup entries into DviPerformanceMechanic rows. */
export function buildMechanicsFromAggregate(data: DviAggregateResponse): DviPerformanceMechanic[] {
  const techEntries = data.techWithInspection ?? [];
  return techEntries
    .filter((t) => t.techName)
    .map((t) => {
      const totalInspections = asNumber(t.totalInspections);
      const findings = asNumber(t.findings);
      const recommendationRate =
        totalInspections > 0
          ? Math.round((findings / totalInspections) * 1000) / 10
          : 0;
      return {
        mechanicId: t._id ?? t.techName ?? "",
        mechanicName: t.techName ?? "Unknown",
        totalInspections,
        totalItemsChecked: totalInspections,
        totalItemsRecommended: findings,
        recommendationRate,
      };
    })
    .sort((a, b) => b.totalInspections - a.totalInspections);
}

/** Returns a color class based on recommendation rate relative to a threshold. */
export function recommendationRateColorClass(
  rate: number,
  checkedCount: number,
  opts: { lowSampleThreshold?: number; warnThreshold?: number; highThreshold?: number } = {}
): string {
  const { lowSampleThreshold = 3, warnThreshold = 30, highThreshold = 60 } = opts;
  if (checkedCount < lowSampleThreshold) return "text-slate-400 dark:text-slate-500";
  if (rate >= highThreshold) return "text-red-700 dark:text-red-400";
  if (rate >= warnThreshold) return "text-amber-700 dark:text-amber-400";
  return "text-teal-700 dark:text-teal-400";
}

/** Returns a cell background class based on recommendation rate. */
export function recommendationRateBgClass(
  rate: number,
  checkedCount: number,
  opts: { lowSampleThreshold?: number; warnThreshold?: number; highThreshold?: number } = {}
): string {
  const { lowSampleThreshold = 3, warnThreshold = 30, highThreshold = 60 } = opts;
  if (checkedCount < lowSampleThreshold) return "";
  if (rate >= highThreshold) return "bg-red-50 dark:bg-red-950/20";
  if (rate >= warnThreshold) return "bg-amber-50 dark:bg-amber-950/20";
  return "bg-teal-50/50 dark:bg-teal-950/20";
}

/** Format a recommendation rate for display. */
export function fmtRate(rate: number | undefined): string {
  if (rate === undefined || rate === null) return "—";
  return `${Math.round(rate * 10) / 10}%`;
}
