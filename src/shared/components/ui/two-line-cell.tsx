import type { ReactNode } from "react";

import { cn } from "@/shared/lib/cn";

export interface TwoLineCellProps {
  /** Primary line — bold by default. */
  primary: ReactNode;
  /** Optional secondary line — muted, used for derived/auxiliary info. */
  secondary?: ReactNode;
  /** When true, render an em dash for missing primary content. */
  primaryFallback?: boolean;
  className?: string;
  primaryClassName?: string;
  secondaryClassName?: string;
  /** Optional title attribute to expose the full secondary on hover when truncated. */
  secondaryTitle?: string;
}

/**
 * Reusable two-line cell used by table columns where one logical value has
 * a primary label and a derived secondary label (e.g. coverage type + brand
 * scope summary, customer + email, vehicle + plate).
 */
export function TwoLineCell({
  primary,
  secondary,
  primaryFallback,
  className,
  primaryClassName,
  secondaryClassName,
  secondaryTitle,
}: TwoLineCellProps) {
  const isEmpty = primaryFallback && (primary == null || primary === "");
  return (
    <div className={cn("flex min-w-0 flex-col", className)}>
      <span
        className={cn(
          "truncate text-sm text-slate-900 dark:text-slate-100",
          primaryClassName
        )}
      >
        {isEmpty ? "—" : primary}
      </span>
      {secondary ? (
        <span
          title={secondaryTitle}
          className={cn(
            "truncate text-xs text-slate-500 dark:text-slate-400",
            secondaryClassName
          )}
        >
          {secondary}
        </span>
      ) : null}
    </div>
  );
}
