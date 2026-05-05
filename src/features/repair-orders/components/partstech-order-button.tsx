"use client";

import { ExternalLink, Package } from "lucide-react";

import { cn } from "@/shared/lib/cn";

// ── Types ────────────────────────────────────────────
interface PartsTechOrderButtonLabels {
  orderOnline: string;
  orderOnlineHint: string;
  opening: string;
  returnNotice: string;
  partsTechOpenNotice: string;
}

interface PartsTechOrderButtonProps {
  onClick: () => void;
  disabled?: boolean;
  isLoading?: boolean;
  isPartsTechOpen?: boolean;
  labels: PartsTechOrderButtonLabels;
}

// ── Component ────────────────────────────────────────
export const PartsTechOrderButton = ({
  onClick,
  disabled = false,
  isLoading = false,
  isPartsTechOpen = false,
  labels,
}: PartsTechOrderButtonProps) => {
  const isBusy = disabled || isLoading;

  return (
    <div className="shrink-0 border-t border-slate-200 pt-3 dark:border-navy-600">
      {isPartsTechOpen ? (
        <div className="mb-2 flex items-center gap-2 rounded-lg bg-teal-50 px-3 py-2 dark:bg-teal-700/15">
          <ExternalLink className="size-3.5 shrink-0 text-teal-700 dark:text-teal-400" strokeWidth={1.5} />
          <p className="text-xs font-medium text-teal-800 dark:text-teal-300">
            {labels.partsTechOpenNotice}
          </p>
        </div>
      ) : (
        <p className="mb-2 text-[11px] text-slate-500 dark:text-slate-400">{labels.returnNotice}</p>
      )}
      <button
        type="button"
        onClick={onClick}
        disabled={isBusy || isPartsTechOpen}
        title={labels.orderOnlineHint}
        className={cn(
          "flex w-full items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold shadow-xs transition-colors",
          "bg-teal-700 text-white hover:bg-teal-800",
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-200",
          "disabled:pointer-events-none disabled:opacity-50 dark:focus-visible:outline-teal-700"
        )}
      >
        <Package className="size-4 shrink-0" strokeWidth={1.5} aria-hidden />
        <span>{isLoading ? labels.opening : labels.orderOnline}</span>
      </button>
    </div>
  );
};
