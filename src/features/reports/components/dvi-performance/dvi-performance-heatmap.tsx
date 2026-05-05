"use client"; // Client: collapse state

import { useState } from "react";
import { ChevronRight, ChevronDown, AlertCircle, ChevronUp, ChevronsUpDown } from "lucide-react";
import { useTranslations } from "next-intl";

import type {
  DviPerformanceCategory,
  DviPerformanceItemRow,
  DviPerformanceMechanic,
  DviSortField,
  DviSortOrder,
} from "../../types/api-report-types";
import {
  recommendationRateBgClass,
  recommendationRateColorClass,
  fmtRate,
} from "../../lib/dvi-performance-transform";

interface DviPerformanceHeatmapProps {
  categories: DviPerformanceCategory[];
  itemRows: DviPerformanceItemRow[];
  mechanics: DviPerformanceMechanic[];
  sort: DviSortField;
  order: DviSortOrder;
  onSort: (sort: DviSortField, order: DviSortOrder) => void;
}

const SortBtn = ({
  field,
  currentSort,
  currentOrder,
  onSort,
}: {
  field: DviSortField;
  currentSort: DviSortField;
  currentOrder: DviSortOrder;
  onSort: (sort: DviSortField, order: DviSortOrder) => void;
}) => {
  const active = currentSort === field;
  const handleClick = () => {
    if (active) {
      onSort(field, currentOrder === "asc" ? "desc" : "asc");
    } else {
      onSort(field, field === "itemName" ? "asc" : "desc");
    }
  };
  return (
    <button type="button" onClick={handleClick} className="ml-1 inline-flex items-center">
      {active ? (
        currentOrder === "asc" ? (
          <ChevronUp className="h-3 w-3 text-teal-600 dark:text-teal-400" strokeWidth={1.5} />
        ) : (
          <ChevronDown className="h-3 w-3 text-teal-600 dark:text-teal-400" strokeWidth={1.5} />
        )
      ) : (
        <ChevronsUpDown className="h-3 w-3 text-slate-400" strokeWidth={1.5} />
      )}
    </button>
  );
};

const LOW_SAMPLE = 3;
// Minimum items a mechanic must have checked across all inspections to merit
// their own heatmap column. Mechanics below this threshold are real employees
// assigned to jobs but not filling out item-level inspection detail — their
// columns would be almost entirely dashes and add no analytical value.
const MIN_ITEMS_FOR_COLUMN = 10;

const RateCell = ({
  checkedCount,
  recommendedCount,
  rate,
}: {
  checkedCount: number;
  recommendedCount: number;
  rate: number;
}) => {
  const bg = recommendationRateBgClass(rate, checkedCount);
  const color = recommendationRateColorClass(rate, checkedCount);
  return (
    <td
      className={`whitespace-nowrap border-b border-r border-slate-100 px-2 py-1.5 text-center font-mono text-xs dark:border-[#1A2234] ${bg}`}
      title={checkedCount < LOW_SAMPLE ? "Low sample" : `${recommendedCount} of ${checkedCount} checked`}
    >
      <span className={`font-medium ${color}`}>
        {checkedCount < LOW_SAMPLE ? "—" : fmtRate(rate)}
      </span>
      {checkedCount >= LOW_SAMPLE ? (
        <span className="ml-1 text-[10px] text-slate-400 dark:text-slate-500">
          ({checkedCount})
        </span>
      ) : null}
    </td>
  );
};

export const DviPerformanceHeatmap = ({
  categories,
  itemRows,
  mechanics,
  sort,
  order,
  onSort,
}: DviPerformanceHeatmapProps) => {
  const t = useTranslations("reports.dviPerformance");
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  // Only render columns for mechanics who have actually completed item-level
  // inspection work. Mechanics with < MIN_ITEMS_FOR_COLUMN total items checked
  // produce nothing but dashes and obscure the meaningful columns.
  const activeColumns = mechanics
    .filter((m) => m.totalItemsChecked >= MIN_ITEMS_FOR_COLUMN)
    .sort((a, b) => b.totalItemsChecked - a.totalItemsChecked);

  const toggleCategory = (categoryId: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(categoryId)) {
        next.delete(categoryId);
      } else {
        next.add(categoryId);
      }
      return next;
    });
  };

  if (categories.length === 0 || itemRows.length === 0) return null;

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-[#243044]">
      <table className="w-full border-collapse text-left" role="grid" aria-label={t("heatmapAria")}>
        <thead>
          {/* Mechanic header row */}
          <tr className="bg-slate-50 dark:bg-[#1A2234]">
            <th
              scope="col"
              className="sticky left-0 z-10 min-w-[220px] border-b border-r border-slate-200 bg-slate-50 px-3 py-2 dark:border-[#243044] dark:bg-[#1A2234]"
            >
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t("colInspectionItem")}
                </span>
                {/* Sort by item name */}
                <SortBtn field="itemName" currentSort={sort} currentOrder={order} onSort={onSort} />
                {/* Sort by rec rate */}
                <span className="text-[10px] text-slate-400 dark:text-slate-500">{t("colRate")}</span>
                <SortBtn field="recommendationRate" currentSort={sort} currentOrder={order} onSort={onSort} />
                {/* Sort by checked count */}
                <span className="text-[10px] text-slate-400 dark:text-slate-500">{t("colN")}</span>
                <SortBtn field="checkedCount" currentSort={sort} currentOrder={order} onSort={onSort} />
              </div>
            </th>
            {/* "All mechanics" aggregate column */}
            <th
              scope="col"
              className="whitespace-nowrap border-b border-r border-slate-200 px-2 py-2 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-700 dark:border-[#243044] dark:text-slate-200"
            >
              {t("colAllMechanics")}
            </th>
            {activeColumns.map((m) => (
              <th
                key={m.mechanicId}
                scope="col"
                className="whitespace-nowrap border-b border-r border-slate-200 px-2 py-2 text-center text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:border-[#243044] dark:text-slate-400"
              >
                {m.mechanicName}
              </th>
            ))}
          </tr>
          {/* Totals row */}
          <tr className="bg-slate-50/50 dark:bg-[#111827]">
            <td className="sticky left-0 z-10 border-b border-r border-slate-200 bg-slate-50/50 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-[#243044] dark:bg-[#111827] dark:text-slate-200">
              {t("rowInspections")}
            </td>
            <td className="border-b border-r border-slate-200 px-2 py-1.5 text-center font-mono text-xs font-semibold text-slate-700 dark:border-[#243044] dark:text-slate-200">
              {activeColumns.reduce((sum, m) => sum + m.totalInspections, 0).toLocaleString()}
            </td>
            {activeColumns.map((m) => (
              <td
                key={m.mechanicId}
                className="border-b border-r border-slate-200 px-2 py-1.5 text-center font-mono text-xs text-slate-600 dark:border-[#243044] dark:text-slate-300"
              >
                {m.totalInspections.toLocaleString()}
              </td>
            ))}
          </tr>
        </thead>

        <tbody>
          {categories.map((cat) => {
            const isCollapsed = collapsed.has(cat.categoryId);
            const catRows = itemRows.filter((r) => r.categoryId === cat.categoryId);
            const avgRate = cat.avgRecommendationRate;

            return [
              /* Category group header */
              <tr
                key={`cat-${cat.categoryId}`}
                className="cursor-pointer bg-slate-100/70 hover:bg-slate-100 dark:bg-[#1A2234]/60 dark:hover:bg-[#1A2234]"
                onClick={() => toggleCategory(cat.categoryId)}
                role="row"
                aria-expanded={!isCollapsed}
              >
                <td
                  className="sticky left-0 z-10 border-b border-r border-slate-200 bg-slate-100/70 px-3 py-2 dark:border-[#243044] dark:bg-[#1A2234]/60"
                  colSpan={1}
                >
                  <div className="flex items-center gap-1.5">
                    {isCollapsed ? (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-500" strokeWidth={1.5} />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500" strokeWidth={1.5} />
                    )}
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                      {cat.categoryName}
                    </span>
                    <span className="ml-1 text-[11px] text-slate-400 dark:text-slate-500">
                      ({cat.itemCount})
                    </span>
                  </div>
                </td>
                {/* Aggregate rate for category */}
                <td className="border-b border-r border-slate-200 px-2 py-2 text-center dark:border-[#243044]">
                  <span
                    className={`font-mono text-xs font-semibold ${recommendationRateColorClass(avgRate, catRows.length)}`}
                  >
                    {fmtRate(avgRate)}
                  </span>
                </td>
                {activeColumns.map((m) => {
                  // Average recommendation rate across all items in this category for this mechanic
                  const cells = catRows.flatMap((r) =>
                    r.mechanicCells.filter((c) => c.mechanicId === m.mechanicId)
                  );
                  const totalChecked = cells.reduce((s, c) => s + c.checkedCount, 0);
                  const totalRecommended = cells.reduce((s, c) => s + c.recommendedCount, 0);
                  const catRate =
                    totalChecked > 0
                      ? Math.round((totalRecommended / totalChecked) * 1000) / 10
                      : 0;
                  return (
                    <td
                      key={m.mechanicId}
                      className="border-b border-r border-slate-200 px-2 py-2 text-center dark:border-[#243044]"
                    >
                      {totalChecked > 0 ? (
                        <span
                          className={`font-mono text-xs font-medium ${recommendationRateColorClass(catRate, totalChecked)}`}
                        >
                          {fmtRate(catRate)}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-300 dark:text-slate-600">—</span>
                      )}
                    </td>
                  );
                })}
              </tr>,

              /* Item rows within this category */
              ...(!isCollapsed
                ? catRows.map((item) => (
                    <tr
                      key={`item-${item.itemId}`}
                      className="border-b border-slate-100 hover:bg-slate-50 dark:border-[#1A2234] dark:hover:bg-[#111827]/60"
                    >
                      <td className="sticky left-0 z-10 border-b border-r border-slate-100 bg-white px-3 py-1.5 dark:border-[#1A2234] dark:bg-[#0C1222]">
                        <div className="flex items-center gap-1.5">
                          <span className="min-w-0 truncate text-xs text-slate-700 dark:text-slate-300">
                            {item.itemName}
                          </span>
                          {item.isRequired ? (
                            <span
                              className="shrink-0 text-[10px] font-medium text-amber-600 dark:text-amber-400"
                              title="Required item"
                            >
                              *
                            </span>
                          ) : null}
                        </div>
                      </td>
                      {/* Aggregate for this item */}
                      <RateCell
                        checkedCount={item.checkedCount}
                        recommendedCount={item.recommendedCount}
                        rate={item.recommendationRate}
                      />
                      {/* Per-mechanic cells — only for activeColumns */}
                      {activeColumns.map((m) => {
                        const cell = item.mechanicCells.find((c) => c.mechanicId === m.mechanicId);
                        if (!cell) {
                          return (
                            <td
                              key={m.mechanicId}
                              className="border-b border-r border-slate-100 px-2 py-1.5 text-center font-mono text-xs text-slate-300 dark:border-[#1A2234] dark:text-slate-600"
                            >
                              —
                            </td>
                          );
                        }
                        return (
                          <RateCell
                            key={m.mechanicId}
                            checkedCount={cell.checkedCount}
                            recommendedCount={cell.recommendedCount}
                            rate={cell.recommendationRate}
                          />
                        );
                      })}
                    </tr>
                  ))
                : []),
            ];
          })}
        </tbody>
      </table>
    </div>
  );
};

/** Shown inline when only aggregate data is available — no heatmap. */
export const DviHeatmapUnavailable = () => {
  const t = useTranslations("reports.dviPerformance");
  return (
    <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm dark:border-amber-800/30 dark:bg-amber-950/20">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" strokeWidth={1.5} />
      <div>
        <p className="font-medium text-amber-800 dark:text-amber-300">{t("heatmapUnavailableTitle")}</p>
        <p className="mt-0.5 text-amber-700 dark:text-amber-400">{t("heatmapUnavailableBody")}</p>
      </div>
    </div>
  );
};
