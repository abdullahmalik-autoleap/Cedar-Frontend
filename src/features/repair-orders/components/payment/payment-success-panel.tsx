"use client";

import { X } from "lucide-react";

import { AppButton } from "@/shared/components/ui/app-button";

export type SuccessMethod =
  | "card"
  | "cash"
  | "record-card"
  | "check"
  | "third-party"
  | "write-off";

const METHOD_SUBTITLE: Record<SuccessMethod, string> = {
  card: "A Card Payment of",
  cash: "A cash payment of",
  "record-card": "A recorded card payment of",
  check: "A check payment of",
  "third-party": "A third-party payment of",
  "write-off": "A Write-off of",
};

interface PaymentSuccessPanelProps {
  paymentAmount: string;
  remainingBalance: string;
  method?: SuccessMethod;
  onClose: () => void;
  onDone: () => void;
}

export function PaymentSuccessPanel({
  paymentAmount,
  remainingBalance,
  method = "card",
  onClose,
  onDone,
}: PaymentSuccessPanelProps) {
  const subtitlePrefix = METHOD_SUBTITLE[method];
  const remaining = Number.parseFloat(remainingBalance);
  const isPartial = Number.isFinite(remaining) && remaining > 0;

  return (
    <div className="w-[560px] overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/5 dark:bg-zinc-900">
      <div className="relative flex items-center gap-3 px-6 pb-4 pt-6">
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">Payment</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-zinc-800"
        >
          <X size={16} strokeWidth={1.5} />
        </button>
      </div>

      <hr className="border-slate-200/70 dark:border-zinc-700" />

      <div className="flex flex-col items-center gap-6 px-6 py-10">
        <div className="flex flex-col items-center gap-3 text-center">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-zinc-50">
            Payment Successfully Applied
          </h3>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            {subtitlePrefix} ${paymentAmount} was applied to this order.
          </p>
        </div>

        {isPartial ? (
          <span className="inline-flex h-7 items-center rounded-md bg-amber-100 px-3 text-sm font-medium text-amber-700">
            Partial
          </span>
        ) : (
          <span className="inline-flex h-7 items-center rounded-md bg-teal-100 px-3 text-sm font-medium text-teal-700">
            Paid
          </span>
        )}

        <div className="flex w-full flex-col gap-3 rounded-xl bg-slate-50 px-6 py-4 dark:bg-zinc-800">
          <div className="flex justify-between text-sm">
            <span className="text-slate-500 dark:text-zinc-400">Payment Amount</span>
            <span className="font-semibold text-teal-700">${paymentAmount}</span>
          </div>
          <hr className="border-slate-200 dark:border-zinc-700" />
          <div className="flex justify-between text-sm">
            <span className="text-slate-500 dark:text-zinc-400">Remaining Balance</span>
            <span className="font-semibold text-slate-900 dark:text-zinc-50">${remainingBalance}</span>
          </div>
        </div>
      </div>

      <footer className="flex h-14 items-center justify-end gap-4 border-t border-slate-200/70 bg-white px-6 dark:border-zinc-700 dark:bg-zinc-900">
        <AppButton text="Done" onPress={onDone} buttonStyle="primary" buttonType="filled" />
      </footer>
    </div>
  );
}
