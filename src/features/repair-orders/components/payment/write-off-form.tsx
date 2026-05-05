"use client";

import {
  WriteOffReasonSelect,
  type WriteOffReasonValue,
} from "./write-off-reason-select";

export interface WriteOffFormState {
  paymentMethod: WriteOffReasonValue | null;
}

export const EMPTY_WRITE_OFF_FORM: WriteOffFormState = {
  paymentMethod: null,
};

interface WriteOffFormProps {
  value: WriteOffFormState;
  onChange: (next: WriteOffFormState) => void;
  methodOpen: boolean;
  onMethodOpenChange: (open: boolean) => void;
}

export function WriteOffForm({
  value,
  onChange,
  methodOpen,
  onMethodOpenChange,
}: WriteOffFormProps) {
  return (
    <div className="flex w-[340px] flex-col gap-2">
      <label
        htmlFor="write-off-payment-method"
        className="text-xs font-semibold text-slate-900 dark:text-zinc-50"
      >
        Write-Off Reason<span className="text-teal-700">*</span>
      </label>
      <WriteOffReasonSelect
        id="write-off-payment-method"
        value={value.paymentMethod}
        onChange={(next) => onChange({ ...value, paymentMethod: next })}
        open={methodOpen}
        onOpenChange={onMethodOpenChange}
        placeholder="Select Reason"
      />
    </div>
  );
}
