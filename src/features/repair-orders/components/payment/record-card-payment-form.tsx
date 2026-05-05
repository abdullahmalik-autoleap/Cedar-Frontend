"use client";

import type { ChangeEvent, KeyboardEvent } from "react";

import { cn } from "@/shared/lib/cn";
import {
  PaymentMethodSelect,
  type PaymentMethodValue,
} from "./payment-method-select";

export interface RecordCardFormState {
  paymentMethod: PaymentMethodValue | null;
  confirmationNo: string;
  last4Digits: [string, string, string, string];
}

export const EMPTY_RECORD_CARD_FORM: RecordCardFormState = {
  paymentMethod: null,
  confirmationNo: "",
  last4Digits: ["", "", "", ""],
};

interface RecordCardPaymentFormProps {
  value: RecordCardFormState;
  onChange: (next: RecordCardFormState) => void;
  methodOpen: boolean;
  onMethodOpenChange: (open: boolean) => void;
}

export function RecordCardPaymentForm({
  value,
  onChange,
  methodOpen,
  onMethodOpenChange,
}: RecordCardPaymentFormProps) {
  const handlePaymentMethod = (next: PaymentMethodValue) =>
    onChange({ ...value, paymentMethod: next });

  const handleConfirmation = (e: ChangeEvent<HTMLInputElement>) =>
    onChange({ ...value, confirmationNo: e.target.value });

  const handleDigit = (index: number) => (e: ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "").slice(-1);
    const nextDigits = [...value.last4Digits] as RecordCardFormState["last4Digits"];
    nextDigits[index] = raw;
    onChange({ ...value, last4Digits: nextDigits });
    if (raw && index < 3) {
      document.getElementById(`last4-${index + 1}`)?.focus();
    }
  };

  const handleDigitKeyDown = (index: number) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !value.last4Digits[index] && index > 0) {
      document.getElementById(`last4-${index - 1}`)?.focus();
    }
  };

  const inputClass = cn(
    "h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-900 shadow-sm",
    "placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20",
    "dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder:text-zinc-500",
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">NOTE</div>
        <p className="text-xs text-slate-500 dark:text-zinc-400">
          This action records an external card payment. No payment will be processed in the system.
        </p>
      </div>

      <div className="flex w-[340px] flex-col gap-2">
        <label htmlFor="payment-method" className="text-xs font-semibold text-slate-900 dark:text-zinc-50">
          Payment Method<span className="text-teal-700">*</span>
        </label>
        <PaymentMethodSelect
          id="payment-method"
          value={value.paymentMethod}
          onChange={handlePaymentMethod}
          open={methodOpen}
          onOpenChange={onMethodOpenChange}
          placeholder="Select Card"
        />
      </div>

      <div className="flex items-end gap-8">
        <div className="flex flex-1 flex-col gap-2">
          <label htmlFor="last4-0" className="text-xs font-semibold text-slate-900 dark:text-zinc-50">
            Last 4 Digits on Card
          </label>
          <div className="flex gap-3">
            {value.last4Digits.map((digit, index) => (
              <input
                key={index}
                id={`last4-${index}`}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={handleDigit(index)}
                onKeyDown={handleDigitKeyDown(index)}
                aria-label={`Card digit ${index + 1}`}
                className={cn(inputClass, "w-[75px] text-center px-0")}
                placeholder="0"
              />
            ))}
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-2">
          <label htmlFor="confirmation-no" className="text-xs font-semibold text-slate-900 dark:text-zinc-50">
            Confirmation No.
          </label>
          <input
            id="confirmation-no"
            type="text"
            autoComplete="off"
            placeholder="0000 0000 2"
            value={value.confirmationNo}
            onChange={handleConfirmation}
            className={inputClass}
          />
        </div>
      </div>
    </div>
  );
}
