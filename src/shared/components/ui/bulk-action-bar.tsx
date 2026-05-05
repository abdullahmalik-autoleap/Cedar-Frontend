"use client";

import type { ReactNode } from "react";

import { cn } from "@/shared/lib/cn";

export interface BulkActionBarProps {
  /** Number of selected rows. The bar is rendered when > 0 by the caller. */
  selectedCount: number;
  selectedLabel: string;
  onClear: () => void;
  clearLabel: string;
  children: ReactNode;
  className?: string;
}

/**
 * Sticky-style action bar that overlays the toolbar when one or more rows
 * are selected. Caller decides positioning (e.g. inside the toolbar slot).
 *
 * Children are the action buttons (Activate, Deactivate, Delete, …).
 */
export function BulkActionBar({
  selectedCount,
  selectedLabel,
  onClear,
  clearLabel,
  children,
  className,
}: BulkActionBarProps) {
  return (
    <div
      role="region"
      aria-label="Bulk actions"
      className={cn(
        "flex flex-wrap items-center gap-3 rounded-xl border border-teal-300/70 bg-teal-50/70 px-4 py-2.5 shadow-sm",
        "dark:border-teal-500/30 dark:bg-teal-500/10",
        className
      )}
    >
      <span className="text-sm font-semibold text-teal-800 dark:text-teal-200">
        <span className="inline-flex h-6 min-w-[1.5rem] items-center justify-center rounded-full bg-teal-600 px-1.5 text-xs font-semibold text-white">
          {selectedCount}
        </span>{" "}
        {selectedLabel}
      </span>
      <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
        {children}
        <button
          type="button"
          onClick={onClear}
          className="text-xs font-medium text-teal-700 underline-offset-2 hover:underline dark:text-teal-200"
        >
          {clearLabel}
        </button>
      </div>
    </div>
  );
}
