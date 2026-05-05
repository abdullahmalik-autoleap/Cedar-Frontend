"use client"; // Client: interactive sort state

import { useState } from "react";
import { ChevronUp, ChevronDown, ChevronsUpDown } from "lucide-react";
import { useTranslations } from "next-intl";

import type { DviPerformanceMechanic } from "../../types/api-report-types";
import { recommendationRateColorClass } from "../../lib/dvi-performance-transform";

type SortField = "mechanicName" | "totalInspections" | "recommendationRate";
type SortDir = "asc" | "desc";

interface SortState {
  field: SortField;
  dir: SortDir;
}

interface DviPerformanceMechanicTableProps {
  mechanics: DviPerformanceMechanic[];
}

const SortIcon = ({ field, sort }: { field: SortField; sort: SortState }) => {
  if (sort.field !== field)
    return <ChevronsUpDown className="ml-1 inline h-3.5 w-3.5 text-slate-400" strokeWidth={1.5} />;
  return sort.dir === "asc" ? (
    <ChevronUp className="ml-1 inline h-3.5 w-3.5 text-teal-600 dark:text-teal-400" strokeWidth={1.5} />
  ) : (
    <ChevronDown className="ml-1 inline h-3.5 w-3.5 text-teal-600 dark:text-teal-400" strokeWidth={1.5} />
  );
};

export const DviPerformanceMechanicTable = ({ mechanics }: DviPerformanceMechanicTableProps) => {
  const t = useTranslations("reports.dviPerformance");
  const [sort, setSort] = useState<SortState>({ field: "totalInspections", dir: "desc" });

  const handleSort = (field: SortField) => {
    setSort((prev) =>
      prev.field === field
        ? { field, dir: prev.dir === "asc" ? "desc" : "asc" }
        : { field, dir: "desc" }
    );
  };

  const sorted = [...mechanics].sort((a, b) => {
    const mult = sort.dir === "asc" ? 1 : -1;
    if (sort.field === "mechanicName")
      return a.mechanicName.localeCompare(b.mechanicName) * mult;
    if (sort.field === "totalInspections")
      return (a.totalInspections - b.totalInspections) * mult;
    return (a.recommendationRate - b.recommendationRate) * mult;
  });

  const thCls =
    "cursor-pointer select-none whitespace-nowrap py-2 pr-4 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors";
  const tdCls = "py-2 pr-4 text-sm";

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-left">
        <thead>
          <tr className="border-b border-slate-100 dark:border-[#1A2234]">
            <th className={thCls} onClick={() => handleSort("mechanicName")}>
              {t("colMechanic")}
              <SortIcon field="mechanicName" sort={sort} />
            </th>
            <th className={thCls} onClick={() => handleSort("totalInspections")}>
              {t("colInspections")}
              <SortIcon field="totalInspections" sort={sort} />
            </th>
            <th className={thCls}>{t("colItemsChecked")}</th>
            <th className={thCls}>{t("colItemsRecommended")}</th>
            <th className={thCls} onClick={() => handleSort("recommendationRate")}>
              {t("colRecommendationRate")}
              <SortIcon field="recommendationRate" sort={sort} />
            </th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((m) => (
            <tr
              key={m.mechanicId}
              className="border-b border-slate-100 hover:bg-slate-50 dark:border-[#1A2234] dark:hover:bg-[#1A2234]"
            >
              <td className={`${tdCls} font-medium text-slate-900 dark:text-slate-100`}>
                {m.mechanicName}
              </td>
              <td className={`${tdCls} font-mono text-slate-700 dark:text-slate-300`}>
                {m.totalInspections.toLocaleString()}
              </td>
              <td className={`${tdCls} font-mono text-slate-500 dark:text-slate-400`}>
                {m.totalItemsChecked.toLocaleString()}
              </td>
              <td className={`${tdCls} font-mono text-slate-500 dark:text-slate-400`}>
                {m.totalItemsRecommended.toLocaleString()}
              </td>
              <td
                className={`${tdCls} font-mono font-medium ${recommendationRateColorClass(m.recommendationRate, m.totalItemsChecked)}`}
              >
                {m.recommendationRate.toFixed(1)}%
              </td>
            </tr>
          ))}
          {sorted.length === 0 ? (
            <tr>
              <td
                colSpan={5}
                className="py-8 text-center text-sm text-slate-500 dark:text-slate-400"
              >
                {t("noMechanicsData")}
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
};
