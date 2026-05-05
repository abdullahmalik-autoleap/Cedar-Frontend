"use client";

import { CircleDollarSign, CirclePercent, Dot, ReceiptText } from "lucide-react";

interface ServiceAddOverflowMenuLabels {
  addTireQuote: string;
  addTireStorage: string;
  addDiscount: string;
  addRoFee: string;
  comingSoon: string;
}

interface ServiceAddOverflowMenuProps {
  open: boolean;
  labels: ServiceAddOverflowMenuLabels;
  onClose: () => void;
  onOpenTireQuote: () => void;
  onPickAction: (action: "tire_quote" | "tire_storage" | "discount" | "ro_fee") => void;
}

export const ServiceAddOverflowMenu = ({
  open,
  labels,
  onClose,
  onOpenTireQuote,
  onPickAction,
}: ServiceAddOverflowMenuProps) => {
  if (!open) return null;

  return (
    <div
      className="absolute right-0 top-[calc(100%+6px)] z-50 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-[#243044] dark:bg-[#111827]"
      onMouseDown={(event) => event.preventDefault()}
    >
      <button
        type="button"
        onClick={() => {
          onPickAction("tire_quote");
          onOpenTireQuote();
          onClose();
        }}
        className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-[#1A2234]"
      >
        <span className="flex items-center gap-2">
          <Dot className="h-4 w-4" strokeWidth={1.5} />
          {labels.addTireQuote}
        </span>
      </button>

      <div className="my-1 border-t border-slate-200 dark:border-[#243044]" />

      <button
        type="button"
        onClick={() => {
          onPickAction("tire_storage");
          onClose();
        }}
        className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-[#1A2234]"
      >
        <span className="flex items-center gap-2">
          <ReceiptText className="h-4 w-4" strokeWidth={1.5} />
          {labels.addTireStorage}
        </span>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-[#1A2234] dark:text-slate-300">
          {labels.comingSoon}
        </span>
      </button>

      <button
        type="button"
        onClick={() => {
          onPickAction("discount");
          onClose();
        }}
        className="mt-0.5 flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-[#1A2234]"
      >
        <span className="flex items-center gap-2">
          <CirclePercent className="h-4 w-4" strokeWidth={1.5} />
          {labels.addDiscount}
        </span>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-[#1A2234] dark:text-slate-300">
          {labels.comingSoon}
        </span>
      </button>

      <button
        type="button"
        onClick={() => {
          onPickAction("ro_fee");
          onClose();
        }}
        className="mt-0.5 flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-[#1A2234]"
      >
        <span className="flex items-center gap-2">
          <CircleDollarSign className="h-4 w-4" strokeWidth={1.5} />
          {labels.addRoFee}
        </span>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-[#1A2234] dark:text-slate-300">
          {labels.comingSoon}
        </span>
      </button>
    </div>
  );
};
