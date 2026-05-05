import type {
  DviPerformanceItemRow,
  DviPerformanceMechanic,
  DviPerformanceSummary,
} from "../types/api-report-types";
import { rowsToCsv } from "./profitability-export";

function fmtRate(rate: number): string {
  return `${(Math.round(rate * 10) / 10).toFixed(1)}%`;
}

export function buildMechanicsExportCsv(
  mechanics: DviPerformanceMechanic[],
  summary: DviPerformanceSummary | null
): string {
  const headers = [
    "Mechanic",
    "Total Inspections",
    "Items Checked",
    "Items Recommended",
    "Recommendation Rate",
  ];
  const rows = mechanics.map((m) => ({
    Mechanic: m.mechanicName,
    "Total Inspections": String(m.totalInspections),
    "Items Checked": String(m.totalItemsChecked),
    "Items Recommended": String(m.totalItemsRecommended),
    "Recommendation Rate": fmtRate(m.recommendationRate),
  }));

  if (summary) {
    rows.push({
      Mechanic: "ALL MECHANICS",
      "Total Inspections": String(summary.totalInspections),
      "Items Checked": String(summary.totalItemsChecked),
      "Items Recommended": String(summary.totalItemsRecommended),
      "Recommendation Rate": fmtRate(summary.overallRecommendationRate),
    });
  }

  return rowsToCsv(headers, rows);
}

export function buildHeatmapExportCsv(
  itemRows: DviPerformanceItemRow[],
  mechanics: DviPerformanceMechanic[]
): string {
  const headers = [
    "Category",
    "Item",
    "All — Checked",
    "All — Recommended",
    "All — Rate",
    ...mechanics.flatMap((m) => [
      `${m.mechanicName} — Checked`,
      `${m.mechanicName} — Recommended`,
      `${m.mechanicName} — Rate`,
    ]),
  ];

  const rows = itemRows.map((item) => {
    const base: Record<string, string> = {
      Category: item.categoryName,
      Item: item.itemName,
      "All — Checked": String(item.checkedCount),
      "All — Recommended": String(item.recommendedCount),
      "All — Rate": fmtRate(item.recommendationRate),
    };
    for (const m of mechanics) {
      const cell = item.mechanicCells.find((c) => c.mechanicId === m.mechanicId);
      base[`${m.mechanicName} — Checked`] = cell ? String(cell.checkedCount) : "0";
      base[`${m.mechanicName} — Recommended`] = cell ? String(cell.recommendedCount) : "0";
      base[`${m.mechanicName} — Rate`] = cell ? fmtRate(cell.recommendationRate) : "—";
    }
    return base;
  });

  return rowsToCsv(headers, rows);
}
