"use client";

import { X } from "lucide-react";

import { AppButton } from "@/shared/components/ui/app-button";

interface ConfirmPaymentModalProps {
  paymentAmount: string;
  paymentStatus: string;
  newRemainingBalance: string;
  onClose: () => void;
  onConfirm: () => void;
}

export function ConfirmPaymentModal({
  paymentAmount,
  paymentStatus,
  newRemainingBalance,
  onClose,
  onConfirm,
}: ConfirmPaymentModalProps) {
  return (
    <div className="w-[560px] overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/5 dark:bg-zinc-900">
      <div className="relative flex items-center gap-3 px-6 pb-4 pt-6">
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">Confirm payment</h2>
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

      <div className="flex flex-col gap-6 px-6 py-6">
        <p className="text-sm text-slate-900 dark:text-zinc-50">
          Please ensure the terminal is turned on before proceeding.
        </p>

        <div
          role="group"
          aria-label="Payment summary"
          className="flex w-full flex-col gap-3 rounded-xl bg-slate-50 px-6 py-4 dark:bg-zinc-800"
        >
          <div className="flex justify-between text-sm">
            <span className="text-slate-500 dark:text-zinc-400">Payment Amount</span>
            <span className="font-semibold text-teal-700">${paymentAmount}</span>
          </div>
          <hr className="border-slate-200 dark:border-zinc-700" />
          <div className="flex justify-between text-sm">
            <span className="text-slate-500 dark:text-zinc-400">Payment Status</span>
            <span className="font-semibold text-slate-900 dark:text-zinc-50">{paymentStatus}</span>
          </div>
          <hr className="border-slate-200 dark:border-zinc-700" />
          <div className="flex justify-between text-sm">
            <span className="text-slate-500 dark:text-zinc-400">New remaining balance</span>
            <span className="font-semibold text-slate-900 dark:text-zinc-50">${newRemainingBalance}</span>
          </div>
        </div>

        <p className="text-sm text-slate-900 dark:text-zinc-50">
          Request the cardholder to check terminal to confirm the payment amount, proceed and swipe the card
        </p>
      </div>

      <footer className="flex h-14 items-center justify-end gap-4 border-t border-slate-200/70 bg-white px-6 dark:border-zinc-700 dark:bg-zinc-900">
        <button
          type="button"
          onClick={onClose}
          className="text-xs font-medium text-slate-700 underline-offset-4 hover:underline focus:underline focus:outline-none dark:text-zinc-300"
        >
          Cancel
        </button>
        <AppButton text="Confirm" onPress={onConfirm} buttonStyle="primary" buttonType="filled" />
      </footer>
    </div>
  );
}
