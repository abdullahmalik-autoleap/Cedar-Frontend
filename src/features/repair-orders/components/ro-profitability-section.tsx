"use client";

import { useLocale } from "next-intl";

import type { RepairOrderFinancialSnapshot } from "../lib/mock-types";
import { formatCurrency } from "@/shared/lib/format-currency";

interface RoProfitabilitySectionLabels {
  title: string;
  subtitle: string;
  revenue: string;
  cost: string;
  grossProfit: string;
  grossMargin: string;
  partsMargin: string;
  laborMargin: string;
  tireMargin: string;
}

interface RoProfitabilitySectionProps {
  estimate: RepairOrderFinancialSnapshot | null;
  labels: RoProfitabilitySectionLabels;
}

function toNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function marginPercent(revenue: number, cost: number): number {
  if (revenue <= 0) return 0;
  return ((revenue - cost) / revenue) * 100;
}

export const RoProfitabilitySection = ({
  estimate,
  labels,
}: RoProfitabilitySectionProps) => {
  const locale = useLocale();
  const revenue = toNumber(estimate?.total?.total);
  const cost =
    toNumber(estimate?.totalCost?.part) +
    toNumber(estimate?.totalCost?.labor) +
    toNumber(estimate?.totalCost?.tire) +
    toNumber(estimate?.totalCost?.other) +
    toNumber(estimate?.totalCost?.sublet);
  const grossProfit = revenue - cost;
  const grossMargin = marginPercent(revenue, cost);
  const indicatorWidth = Math.min(Math.max(grossMargin, 0), 100);

  const marginRows = [
    {
      label: labels.partsMargin,
      value: marginPercent(toNumber(estimate?.total?.parts), toNumber(estimate?.totalCost?.part)),
    },
    {
      label: labels.laborMargin,
      value: marginPercent(toNumber(estimate?.total?.labor), toNumber(estimate?.totalCost?.labor)),
    },
    {
      label: labels.tireMargin,
      value: marginPercent(toNumber(estimate?.total?.tire), toNumber(estimate?.totalCost?.tire)),
    },
  ];

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">{labels.title}</h2>
      <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">{labels.subtitle}</p>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <div className="rounded-md bg-slate-50 p-3 dark:bg-zinc-800/60">
          <p className="text-xs text-slate-500 dark:text-zinc-400">{labels.revenue}</p>
          <p className="font-mono text-lg font-semibold text-slate-900 dark:text-zinc-100">
            {formatCurrency(revenue, locale)}
          </p>
        </div>
        <div className="rounded-md bg-slate-50 p-3 dark:bg-zinc-800/60">
          <p className="text-xs text-slate-500 dark:text-zinc-400">{labels.cost}</p>
          <p className="font-mono text-lg font-semibold text-slate-900 dark:text-zinc-100">
            {formatCurrency(cost, locale)}
          </p>
        </div>
      </div>

      <div className="mt-3 rounded-md border border-slate-200 p-3 dark:border-zinc-700">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600 dark:text-zinc-300">{labels.grossProfit}</span>
          <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-zinc-100">
            {formatCurrency(grossProfit, locale)}
          </span>
        </div>
        <div className="mt-2 flex items-center justify-between text-sm">
          <span className="text-slate-600 dark:text-zinc-300">{labels.grossMargin}</span>
          <span className="font-mono tabular-nums text-slate-900 dark:text-zinc-100">
            {grossMargin.toFixed(1)}%
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800">
          <div
            className="h-full rounded-full bg-teal-700 transition-all"
            // Dynamic width is required to visualize the computed gross margin.
            style={{ width: `${indicatorWidth}%` }}
          />
        </div>
      </div>

      <div className="mt-4 space-y-2">
        {marginRows.map((row) => (
          <div key={row.label} className="flex items-center justify-between text-sm">
            <span className="text-slate-600 dark:text-zinc-300">{row.label}</span>
            <span className="font-mono tabular-nums text-slate-900 dark:text-zinc-100">
              {row.value.toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};
