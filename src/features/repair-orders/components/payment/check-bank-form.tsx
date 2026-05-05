"use client";

import type { ChangeEvent } from "react";

import { cn } from "@/shared/lib/cn";
import {
  PaymentMethodSelect,
  type PaymentMethodValue,
} from "./payment-method-select";

export interface CheckBankFormState {
  checkNumber: string;
  paymentMethod: PaymentMethodValue | null;
}

export const EMPTY_CHECK_BANK_FORM: CheckBankFormState = {
  checkNumber: "",
  paymentMethod: null,
};

interface CheckBankFormProps {
  value: CheckBankFormState;
  onChange: (next: CheckBankFormState) => void;
  methodOpen: boolean;
  onMethodOpenChange: (open: boolean) => void;
}

export function CheckBankForm({
  value,
  onChange,
  methodOpen,
  onMethodOpenChange,
}: CheckBankFormProps) {
  const inputClass = cn(
    "h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-900 shadow-sm",
    "placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20",
    "dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50",
  );

  return (
    <div className="flex items-end gap-5">
      <div className="flex w-[340px] flex-col gap-2">
        <label htmlFor="check-number" className="text-xs font-semibold text-slate-900 dark:text-zinc-50">
          Check Number<span className="text-teal-700">*</span>
        </label>
        <input
          id="check-number"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="0000 0000"
          value={value.checkNumber}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            onChange({ ...value, checkNumber: e.target.value })
          }
          className={inputClass}
        />
      </div>

      <div className="flex w-[340px] flex-col gap-2">
        <label htmlFor="check-bank-payment-method" className="text-xs font-semibold text-slate-900 dark:text-zinc-50">
          Check/Bank Type<span className="text-teal-700">*</span>
        </label>
        <PaymentMethodSelect
          id="check-bank-payment-method"
          value={value.paymentMethod}
          onChange={(next) => onChange({ ...value, paymentMethod: next })}
          open={methodOpen}
          onOpenChange={onMethodOpenChange}
          placeholder="Select Type"
        />
      </div>
    </div>
  );
}
