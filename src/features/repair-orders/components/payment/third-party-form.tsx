"use client";

import { cn } from "@/shared/lib/cn";
import {
  ThirdPartyPaymentMethodSelect,
  type ThirdPartyPaymentMethodValue,
} from "./third-party-payment-method-select";
import { ThirdPartyVendorSelect } from "./third-party-vendor-select";

export interface ThirdPartyFormState {
  paymentMethod: ThirdPartyPaymentMethodValue | null;
  vendor: string | null;
  creditMemoReference: string;
}

export const EMPTY_THIRD_PARTY_FORM: ThirdPartyFormState = {
  paymentMethod: null,
  vendor: null,
  creditMemoReference: "",
};

interface ThirdPartyFormProps {
  value: ThirdPartyFormState;
  onChange: (next: ThirdPartyFormState) => void;
  methodOpen: boolean;
  onMethodOpenChange: (open: boolean) => void;
  vendorOpen: boolean;
  onVendorOpenChange: (open: boolean) => void;
}

export function ThirdPartyForm({
  value,
  onChange,
  methodOpen,
  onMethodOpenChange,
  vendorOpen,
  onVendorOpenChange,
}: ThirdPartyFormProps) {
  const inputClass = cn(
    "h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-900 shadow-sm",
    "placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20",
    "dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50",
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-end gap-5">
        <div className="flex w-[340px] flex-col gap-2">
          <label htmlFor="tp-method" className="text-xs font-semibold text-slate-900 dark:text-zinc-50">
            Payment Method<span className="text-teal-700">*</span>
          </label>
          <ThirdPartyPaymentMethodSelect
            id="tp-method"
            value={value.paymentMethod}
            onChange={(next) => onChange({ ...value, paymentMethod: next })}
            open={methodOpen}
            onOpenChange={onMethodOpenChange}
            placeholder="Select Method"
          />
        </div>

        <div className="flex w-[340px] flex-col gap-2">
          <label htmlFor="tp-vendor" className="text-xs font-semibold text-slate-900 dark:text-zinc-50">
            Vendor<span className="text-teal-700">*</span>
          </label>
          <ThirdPartyVendorSelect
            id="tp-vendor"
            value={value.vendor}
            onChange={(next) => onChange({ ...value, vendor: next })}
            open={vendorOpen}
            onOpenChange={onVendorOpenChange}
            placeholder="Select Vendor"
          />
        </div>
      </div>

      <div className="flex w-[340px] flex-col gap-2">
        <label htmlFor="tp-credit-memo-ref" className="text-xs font-semibold text-slate-900 dark:text-zinc-50">
          Credit Memo Reference{" "}
          <span className="font-normal text-slate-500 dark:text-zinc-400">(optional)</span>
        </label>
        <input
          id="tp-credit-memo-ref"
          type="text"
          autoComplete="off"
          placeholder="Enter reference number"
          value={value.creditMemoReference}
          onChange={(e) => onChange({ ...value, creditMemoReference: e.target.value })}
          className={inputClass}
        />
      </div>
    </div>
  );
}
