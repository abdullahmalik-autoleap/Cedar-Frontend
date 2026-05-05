"use client";

// ── Imports ──────────────────────────────────────────
import Link from "next/link";
import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";

import { CardHeaderInfo } from "@/shared/components/ui/card-header-info";
import { cn } from "@/shared/lib/cn";

// ── Types ────────────────────────────────────────────
interface PulseKpiMetricProps {
  label: string;
  value: string;
  delta?: string | null;
  deltaHelpText?: string;
  helpText?: string;
  href?: string;
}

interface DeltaPillProps {
  delta: string;
  helpText?: string;
}

// ── Component ────────────────────────────────────────
export const PulseKpiMetric = ({
  label,
  value,
  delta,
  deltaHelpText,
  helpText,
  href,
}: PulseKpiMetricProps) => {
  const content = (
    <div className="px-4 pt-3 pb-2">
      <dt className="flex items-center gap-1 text-sm font-medium text-slate-500 dark:text-slate-400">
        <span>{label}</span>
        {helpText ? <CardHeaderInfo ariaLabel={label} text={helpText} /> : null}
      </dt>

      <div className="mt-1.5 flex items-baseline gap-2">
        <dd className="text-2xl font-semibold font-mono text-slate-900 dark:text-slate-100">
          {value}
        </dd>
        {delta ? <DeltaPill delta={delta} helpText={deltaHelpText} /> : null}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="mb-1 block rounded-lg outline-none transition-colors hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-teal-500 dark:hover:bg-teal-900/10"
      >
        {content}
      </Link>
    );
  }

  return content;
};

export const PulseKpiSkeleton = () => (
  <div className="p-4">
    <div className="h-3.5 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
    <div className="mt-3 h-7 w-28 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
    <div className="mt-2 h-3 w-16 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
  </div>
);

// ── Internal helpers ─────────────────────────────────
const DeltaPill = ({ delta, helpText }: DeltaPillProps) => {
  const isUp = delta.startsWith("+");
  const isDown = delta.startsWith("-");

  return (
    <span className="group/pill relative inline-flex">
      <span
        className={cn(
          "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold",
          isUp
            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
            : isDown
              ? "bg-red-50 text-red-700 dark:bg-red-900/40 dark:text-red-300"
              : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
        )}
      >
        {isUp ? (
          <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
        ) : isDown ? (
          <ArrowDownRight className="h-3 w-3" strokeWidth={1.5} />
        ) : (
          <ArrowRight className="h-3 w-3" strokeWidth={1.5} />
        )}
        {delta}
      </span>
      {helpText ? (
        <span className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-800 px-2 py-1 text-[10px] font-medium text-white opacity-0 shadow-lg transition-opacity group-hover/pill:opacity-100 dark:bg-[#1A2234]">
          {helpText}
        </span>
      ) : null}
    </span>
  );
};
