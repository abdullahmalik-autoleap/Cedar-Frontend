"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronLeft, Info, Loader2, X } from "lucide-react";

import { cn } from "@/shared/lib/cn";
import { AppButton } from "@/shared/components/ui/app-button";

export type CreditLimitChoice = "default" | "custom";

export const DEFAULT_CHARGE_ACCOUNT_CREDIT_LIMIT = 500;

function formatMoney(value: number): string {
  return value.toFixed(2);
}

export interface SendToArSubFlowProps {
  creditChoice: CreditLimitChoice | null;
  onCreditChoose: (choice: CreditLimitChoice) => void;
  customAmount: string;
  onCustomAmountChange: (value: string) => void;
  defaultIsUnlimited: boolean;
  accountConfirming: boolean;
  accountCreating: boolean;
  accountCreated: boolean;
  canCreate: boolean;
  onCreate: () => void;
  onBack: () => void;
  onProceed: () => void;
  standalone?: boolean;
}

export function SendToArSubFlow({
  creditChoice,
  onCreditChoose,
  customAmount,
  onCustomAmountChange,
  defaultIsUnlimited,
  accountConfirming,
  accountCreating,
  accountCreated,
  canCreate,
  onCreate,
  onBack,
  onProceed,
  standalone,
}: SendToArSubFlowProps) {
  const body = (
    <div className="flex flex-col gap-4 px-5 py-4">
      {!accountCreating ? (
        <div className="flex flex-col gap-3 text-sm text-slate-900 dark:text-zinc-50">
          <p>This RO can only be finalized as AR if the customer has a charge account.</p>
          <p>Continuing with this action will create a charge account for the customer. Do you wish to proceed?</p>
        </div>
      ) : null}

      {accountCreating ? (
        <div
          role="status"
          aria-live="polite"
          aria-label="Creating charge account"
          className="flex items-center justify-center py-7"
        >
          <Loader2 size={32} strokeWidth={2} className="animate-spin text-teal-700" />
        </div>
      ) : accountConfirming ? (
        <ConfirmChargeAccountBlock
          creditChoice={creditChoice}
          customAmount={customAmount}
          defaultIsUnlimited={defaultIsUnlimited}
          onBack={onBack}
          onProceed={onProceed}
        />
      ) : (
        <>
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-900 dark:text-zinc-50">
              <Info size={16} strokeWidth={1.5} />
              <span>Credit limit:</span>
            </div>

            <RadioRow
              label={
                defaultIsUnlimited
                  ? "Use Default Credit Limit (Unlimited)"
                  : `Use Default Credit Limit ($${formatMoney(DEFAULT_CHARGE_ACCOUNT_CREDIT_LIMIT)})`
              }
              checked={creditChoice === "default"}
              onCheck={() => onCreditChoose("default")}
            />

            <div className="flex items-center gap-3">
              <RadioRow
                label="Set Custom Amount"
                checked={creditChoice === "custom"}
                onCheck={() => onCreditChoose("custom")}
              />
              <div className="flex h-10 w-[235px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 shadow-sm focus-within:border-teal-700 dark:border-zinc-700 dark:bg-zinc-800">
                <span className="text-sm font-medium text-slate-900 dark:text-zinc-50">$</span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={customAmount}
                  onChange={(e) => {
                    if (creditChoice !== "custom") onCreditChoose("custom");
                    onCustomAmountChange(e.target.value);
                  }}
                  placeholder="0.00"
                  aria-label="Custom credit limit amount"
                  disabled={accountCreated}
                  className="flex-1 bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-70 dark:text-zinc-50"
                />
              </div>
            </div>
          </div>

          <AppButton
            text={accountCreated ? "Charge Account Created" : "Create Charge Account"}
            onPress={!canCreate || accountCreated ? undefined : onCreate}
            buttonStyle="secondary"
            buttonType="filled"
            className="w-[194px]"
          />
        </>
      )}
    </div>
  );

  if (standalone) return body;
  return <div className="border-t border-slate-200 dark:border-zinc-700">{body}</div>;
}

interface ConfirmChargeAccountBlockProps {
  creditChoice: CreditLimitChoice | null;
  customAmount: string;
  defaultIsUnlimited: boolean;
  onBack: () => void;
  onProceed: () => void;
}

function ConfirmChargeAccountBlock({
  creditChoice,
  customAmount,
  defaultIsUnlimited,
  onBack,
  onProceed,
}: ConfirmChargeAccountBlockProps) {
  const summaryAmountLabel =
    creditChoice === "custom"
      ? customAmount.trim() !== "" ? `$${customAmount}` : "$—"
      : defaultIsUnlimited
        ? "Unlimited"
        : `$${formatMoney(DEFAULT_CHARGE_ACCOUNT_CREDIT_LIMIT)}`;
  const summaryChoiceLabel = creditChoice === "custom" ? "Custom" : "Default";

  return (
    <>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-slate-900 dark:text-zinc-50">Credit limit</span>
        <div className="flex h-10 w-[340px] items-center justify-between rounded-lg border border-transparent bg-slate-50 px-3 dark:bg-zinc-800">
          <span className="text-sm font-medium text-slate-900 dark:text-zinc-50">{summaryAmountLabel}</span>
          <span className="text-sm text-slate-500 dark:text-zinc-400">{summaryChoiceLabel}</span>
        </div>
      </div>

      <div className="flex flex-col gap-3 text-sm text-slate-900 dark:text-zinc-50">
        <p>Opening a charge account for this customer would mean:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>You can maintain an AR balance for them.</li>
          <li>You&apos;ll be able to send bulk statements to them.</li>
        </ul>
        <p>We strongly recommend against reversing this action once enabled to preserve statement history.</p>
        <p>Would you like to proceed?</p>
      </div>

      <div className="flex items-center gap-2">
        <AppButton
          text="Back"
          onPress={onBack}
          buttonStyle="secondary"
          buttonType="filled"
          leftIcon={<ChevronLeft size={16} strokeWidth={1.5} />}
        />
        <AppButton text="Proceed" onPress={onProceed} buttonStyle="secondary" buttonType="filled" />
      </div>
    </>
  );
}

interface RadioRowProps {
  label: string;
  checked: boolean;
  onCheck: () => void;
}

function RadioRow({ label, checked, onCheck }: RadioRowProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onCheck}
      className="flex items-center gap-3 text-left"
    >
      <span
        className={cn(
          "flex h-5 w-5 items-center justify-center rounded-full border bg-white shadow-sm",
          checked ? "border-teal-700" : "border-slate-300",
        )}
      >
        {checked ? <span className="h-2.5 w-2.5 rounded-full bg-teal-700" /> : null}
      </span>
      <span className="text-sm font-medium text-slate-900 dark:text-zinc-50">{label}</span>
    </button>
  );
}

interface ChargeAccountCreatedToastProps {
  onDismiss: () => void;
}

export function ChargeAccountCreatedToast({ onDismiss }: ChargeAccountCreatedToastProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return null;

  return createPortal(
    <div
      role="status"
      aria-live="polite"
      style={{ boxShadow: "0 12px 16px -4px rgba(0,0,0,0.10), 0 4px 6px -2px rgba(0,0,0,0.05)" }}
      className="fixed bottom-8 left-1/2 z-[60] flex w-[431px] -translate-x-1/2 items-center gap-10 rounded-xl border border-emerald-300 bg-emerald-50 p-4"
    >
      <div className="flex flex-1 items-center gap-2">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500"
        >
          <Check size={18} strokeWidth={2.5} className="text-white" />
        </span>
        <div className="flex flex-1 flex-col gap-1">
          <span className="text-xs font-semibold text-slate-900">Success!</span>
          <span className="text-sm text-slate-500">Customer charge account opened successfully.</span>
        </div>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="flex h-5 w-5 shrink-0 items-center justify-center text-slate-900"
      >
        <X size={16} strokeWidth={1.5} />
      </button>
    </div>,
    document.body,
  );
}
