"use client";

import { useLocale } from "next-intl";

import { Button } from "@/shared/components/ui/button";
import { formatCurrency } from "@/shared/lib/format-currency";

interface TireQuoteSummaryFooterLabels {
  selectedQty: string;
  tireTotal: string;
  addOnTotal: string;
  grandTotal: string;
  addToEstimate: string;
}

interface TireQuoteSummaryFooterProps {
  labels: TireQuoteSummaryFooterLabels;
  selectedTireCount: number;
  tireTotal: number;
  addOnTotal: number;
  grandTotal: number;
  disabled?: boolean;
  onSubmit: () => void;
}

export const TireQuoteSummaryFooter = ({
  labels,
  selectedTireCount,
  tireTotal,
  addOnTotal,
  grandTotal,
  disabled = false,
  onSubmit,
}: TireQuoteSummaryFooterProps) => {
  const locale = useLocale();

  return (
    <footer className="shrink-0 border-t border-slate-200 bg-white px-5 py-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
          <span className="font-medium">{labels.selectedQty.replace("__COUNT__", String(selectedTireCount))}</span>
          <span className="hidden h-3 w-px bg-slate-200 sm:block" />
          <span>
            {labels.tireTotal}:{" "}
            <span className="font-mono tabular-nums text-slate-800">{formatCurrency(tireTotal, locale)}</span>
          </span>
          {addOnTotal > 0 ? (
            <span>
              {labels.addOnTotal}:{" "}
              <span className="font-mono tabular-nums text-slate-800">{formatCurrency(addOnTotal, locale)}</span>
            </span>
          ) : null}
          <span className="font-semibold text-slate-900">
            {labels.grandTotal}:{" "}
            <span className="font-mono tabular-nums">{formatCurrency(grandTotal, locale)}</span>
          </span>
        </div>
        <Button
          type="button"
          variant="primary"
          size="sm"
          disabled={disabled}
          onClick={onSubmit}
          className="shrink-0 whitespace-nowrap px-5 text-xs shadow-xs"
        >
          {labels.addToEstimate}
        </Button>
      </div>
    </footer>
  );
};
