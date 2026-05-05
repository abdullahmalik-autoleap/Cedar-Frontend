"use client";

import { AlertTriangle, ArrowDownRight, ArrowRight, ArrowUpRight, CircleCheckBig } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/shared/lib/cn";

import { CardHeaderInfo } from "./card-header-info";

export type KpiMetricStatus = "good" | "caution" | "problem";

interface KpiMetricProps {
  label: string;
  value: string;
  delta?: string | null;
  priorValue?: string | null;
  priorLabel?: string;
  status?: KpiMetricStatus;
  helpText?: string;
  infoAriaLabel?: string;
  href?: string;
  onClick?: () => void;
  className?: string;
  valueClassName?: string;
  leading?: ReactNode;
}

const STATUS_CLASSES: Record<KpiMetricStatus, string> = {
  good: "border-emerald-200 bg-emerald-50/60 dark:border-emerald-800/70 dark:bg-emerald-950/30",
  caution: "border-amber-200 bg-amber-50/60 dark:border-amber-800/70 dark:bg-amber-950/30",
  problem: "border-red-200 bg-red-50/60 dark:border-red-800/70 dark:bg-red-950/30",
};

export const KpiMetric = ({
  label,
  value,
  delta,
  priorValue,
  priorLabel,
  status,
  helpText,
  infoAriaLabel,
  href,
  onClick,
  className,
  valueClassName,
  leading,
}: KpiMetricProps) => {
  const content = (
    <div
      className={cn(
        "rounded-lg border border-transparent p-3 transition-colors",
        status ? STATUS_CLASSES[status] : "",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <dt className="flex items-center gap-1 text-xs font-medium text-gray-500 dark:text-gray-400">
          {leading}
          <span>{label}</span>
          {helpText ? <CardHeaderInfo ariaLabel={infoAriaLabel ?? label} text={helpText} /> : null}
        </dt>
        {status ? <StatusGlyph status={status} /> : null}
      </div>

      <dd
        className={cn(
          "mt-1 font-mono text-lg font-semibold text-gray-900 dark:text-gray-100",
          valueClassName
        )}
      >
        {value}
      </dd>

      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
        {delta ? <DeltaPill delta={delta} /> : null}
        {priorValue ? (
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {priorLabel ? `${priorLabel}: ${priorValue}` : priorValue}
          </span>
        ) : null}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-teal-500">
        {content}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="rounded-lg text-left outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-teal-500"
      >
        {content}
      </button>
    );
  }

  return content;
};

export const KpiMetricSkeleton = ({ className }: { className?: string }) => (
  <div className={cn("rounded-lg border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-900", className)}>
    <div className="h-3 w-28 animate-pulse rounded bg-slate-200 dark:bg-gray-700" />
    <div className="mt-2 h-6 w-24 animate-pulse rounded bg-slate-200 dark:bg-gray-700" />
    <div className="mt-2 h-3 w-20 animate-pulse rounded bg-slate-200 dark:bg-gray-700" />
  </div>
);

function DeltaPill({ delta }: { delta: string }) {
  const isUp = delta.startsWith("+");
  const isDown = delta.startsWith("-");

  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold",
        isUp
          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
          : isDown
            ? "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300"
            : "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200"
      )}
    >
      {isUp ? <ArrowUpRight className="h-3 w-3" /> : isDown ? <ArrowDownRight className="h-3 w-3" /> : <ArrowRight className="h-3 w-3" />}
      {delta}
    </span>
  );
}

function StatusGlyph({ status }: { status: KpiMetricStatus }) {
  if (status === "good") {
    return <CircleCheckBig className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden />;
  }
  if (status === "caution") {
    return <AlertTriangle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" aria-hidden />;
  }
  return <AlertTriangle className="h-3.5 w-3.5 text-red-600 dark:text-red-400" aria-hidden />;
}
