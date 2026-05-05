"use client";

import { ArrowRight } from "lucide-react";
import { useLocale } from "next-intl";

import { formatCurrency } from "@/shared/lib/format-currency";
import type { DeferredServiceRecord } from "../lib/mock-types";

interface DeferredServiceCardLabels {
  clickHint: string;
  deferredAt: string;
  fromRo: string;
  total: string;
}

interface DeferredServiceCardProps {
  service: DeferredServiceRecord;
  labels: DeferredServiceCardLabels;
  onClickAdd?: (service: DeferredServiceRecord) => void;
}

function formatRelativeTime(iso: string | undefined, locale: string): string {
  if (!iso) return "—";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "—";

  const diffMs = parsed.getTime() - Date.now();
  const minuteMs = 60 * 1000;
  const hourMs = 60 * minuteMs;
  const dayMs = 24 * hourMs;
  const weekMs = 7 * dayMs;
  const monthMs = 30 * dayMs;
  const yearMs = 365 * dayMs;

  const getValue = (unitMs: number) => Math.round(diffMs / unitMs);
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });

  if (Math.abs(diffMs) < hourMs) return rtf.format(getValue(minuteMs), "minute");
  if (Math.abs(diffMs) < dayMs) return rtf.format(getValue(hourMs), "hour");
  if (Math.abs(diffMs) < weekMs) return rtf.format(getValue(dayMs), "day");
  if (Math.abs(diffMs) < monthMs) return rtf.format(getValue(weekMs), "week");
  if (Math.abs(diffMs) < yearMs) return rtf.format(getValue(monthMs), "month");
  return rtf.format(getValue(yearMs), "year");
}

export const DeferredServiceCard = ({ service, labels, onClickAdd }: DeferredServiceCardProps) => {
  const locale = useLocale();
  const latestAuth = service.serviceAuthHistory?.[0];
  const estimateCode = service.estimate?.estimateCode ?? "—";
  const deferredAt = formatRelativeTime(latestAuth?.createdAt, locale);
  const total = formatCurrency(service.serviceTotal?.total, locale);

  return (
    <button
      type="button"
      onClick={() => onClickAdd?.(service)}
      className="w-full rounded-lg border border-slate-400/85 bg-white p-2 text-left shadow-sm transition-[border-color,box-shadow,background-color] hover:border-slate-500 hover:shadow-md dark:border-[#334155] dark:bg-[#111827]/80 dark:hover:border-[#475569]"
    >
      <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-50">{service.title ?? "—"}</p>
      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
        {labels.fromRo} {estimateCode}
      </p>
      <div className="mt-1 flex items-center justify-between gap-2">
        <p className="text-xs text-slate-600 dark:text-slate-400">
          {labels.deferredAt}: {deferredAt}
        </p>
        <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
          {labels.total}: {total}
        </p>
      </div>
      <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-slate-700 dark:text-slate-300">
        <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        {labels.clickHint}
      </p>
    </button>
  );
};
