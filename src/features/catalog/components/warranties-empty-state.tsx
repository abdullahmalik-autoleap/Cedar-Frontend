"use client";

import type { ReactNode } from "react";
import { ShieldCheck } from "lucide-react";

import { cn } from "@/shared/lib/cn";

export interface WarrantiesEmptyStateProps {
  icon?: ReactNode;
  headline: string;
  body: string;
  primaryAction?: ReactNode;
  secondaryAction?: ReactNode;
  className?: string;
}

/**
 * Centered, low-density empty state used by the warranties table for both
 * the "no data yet" and "no results match these filters" cases.
 */
export function WarrantiesEmptyState({
  icon,
  headline,
  body,
  primaryAction,
  secondaryAction,
  className,
}: WarrantiesEmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 px-6 py-16 text-center",
        className
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-300">
        {icon ?? <ShieldCheck className="h-6 w-6" strokeWidth={1.5} />}
      </div>
      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{headline}</h3>
      <p className="max-w-md text-sm text-slate-500 dark:text-slate-400">{body}</p>
      {primaryAction || secondaryAction ? (
        <div className="mt-2 flex items-center gap-2">
          {primaryAction}
          {secondaryAction}
        </div>
      ) : null}
    </div>
  );
}
