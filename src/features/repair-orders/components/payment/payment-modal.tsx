// TODO: i18n — all user-visible strings are inline English for the mockup phase.
// Move to messages/en.json + messages/fr.json under repairOrders.payment namespace
// when backend is wired.
"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, Check, ChevronDown, Plus, X } from "lucide-react";

import { cn } from "@/shared/lib/cn";
import { AppButton } from "@/shared/components/ui/app-button";

import { usePaymentFlags } from "./use-payment-flags";
import { EmailCopyPill, PhoneCopyPill } from "./email-copy-pill";
import { ConfirmPaymentModal } from "./confirm-payment-modal";
import { PaymentInProgressModal } from "./payment-in-progress-modal";
import {
  PaymentSuccessPanel,
  type SuccessMethod,
} from "./payment-success-panel";
import {
  EMPTY_RECORD_CARD_FORM,
  RecordCardPaymentForm,
  type RecordCardFormState,
} from "./record-card-payment-form";
import {
  CheckBankForm,
  EMPTY_CHECK_BANK_FORM,
  type CheckBankFormState,
} from "./check-bank-form";
import {
  EMPTY_THIRD_PARTY_FORM,
  ThirdPartyForm,
  type ThirdPartyFormState,
} from "./third-party-form";
import {
  EMPTY_WRITE_OFF_FORM,
  WriteOffForm,
  type WriteOffFormState,
} from "./write-off-form";
import { WriteOffReasonSelect, type WriteOffReasonValue } from "./write-off-reason-select";
import {
  ChargeAccountCreatedToast,
  DEFAULT_CHARGE_ACCOUNT_CREDIT_LIMIT,
  SendToArSubFlow,
  type CreditLimitChoice,
} from "./send-to-ar-sub-flow";

// ── Types ─────────────────────────────────────────────────────────────────────

type PaymentType =
  | "cash"
  | "card"
  | "record-card"
  | "check-bank"
  | "third-party"
  | "write-off"
  | "accounts-receivable";

type CardEntryMode = "swipe" | "keyed";
type PostPaymentRouteChoice = "write-off" | "third-party";
type PostArPaymentType = "card" | "cash" | "record-card" | "check-bank" | "write-off";

// ── Mock data (replace with real RO/customer props when backend wires up) ─────

const TOTAL_ORDER_AMOUNT = 180;
const PAID_TO_DATE = 35;
const INITIAL_REMAINING_BALANCE = Math.max(0, TOTAL_ORDER_AMOUNT - PAID_TO_DATE);
const DEFAULT_PAYMENT_AMOUNT =
  INITIAL_REMAINING_BALANCE > 0 ? INITIAL_REMAINING_BALANCE.toFixed(2) : "";
const AVAILABLE_CREDIT = 55;
const MOCK_API_DELAY_MS = 2000;
const TOAST_AUTO_DISMISS_MS = 5000;
const TERMINAL_OPTIONS = ["Terminal 1", "Terminal 2", "Terminal 3"] as const;
const THIRD_PARTY_FINALIZE_ACCOUNTS = [
  "MyFleetCenter (#FLT-2841)",
  "ARI Fleet (#ARI-7733)",
  "Element Fleet (#EFC-9921)",
  "LeasePlan (#LP-5519)",
] as const;

const EMPTY_CARD_DETAILS = {
  cardNumber: "",
  expirationDate: "",
  cvv: "",
  cardholderName: "",
  streetAddress: "",
  zipCode: "",
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatMoney(value: number): string {
  return value.toFixed(2);
}

function parseAmount(raw: string): number {
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

// ── Shared input class ────────────────────────────────────────────────────────

const inputClass =
  "h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50";

// ── Component ─────────────────────────────────────────────────────────────────

interface PaymentModalProps {
  onClose: () => void;
}

export function PaymentModal({ onClose }: PaymentModalProps) {
  const {
    finalizationEnabled,
    globalPayEnabled,
    canOpenArAccount,
    arDefaultCreditIsUnlimited,
    customerHasChargeAccount,
  } = usePaymentFlags();

  // ── Form state ──────────────────────────────────────────────────────────────
  const [amount, setAmount] = useState(DEFAULT_PAYMENT_AMOUNT);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showInProgressModal, setShowInProgressModal] = useState(false);
  const [paymentComplete, setPaymentComplete] = useState(false);
  const [paymentType, setPaymentType] = useState<PaymentType>(() =>
    globalPayEnabled ? "card" : "record-card",
  );
  const [cardEntryMode, setCardEntryMode] = useState<CardEntryMode>("swipe");
  const [cardDetails, setCardDetails] = useState(EMPTY_CARD_DETAILS);
  const [recordCardForm, setRecordCardForm] = useState<RecordCardFormState>(EMPTY_RECORD_CARD_FORM);
  const [checkBankForm, setCheckBankForm] = useState<CheckBankFormState>(EMPTY_CHECK_BANK_FORM);
  const [writeOffForm, setWriteOffForm] = useState<WriteOffFormState>(EMPTY_WRITE_OFF_FORM);
  const [thirdPartyForm, setThirdPartyForm] = useState<ThirdPartyFormState>(EMPTY_THIRD_PARTY_FORM);
  const [selectedTerminal, setSelectedTerminal] = useState<string>(TERMINAL_OPTIONS[0]);
  const [isTerminalOpen, setIsTerminalOpen] = useState(false);
  const [isPaymentMethodOpen, setIsPaymentMethodOpen] = useState(false);
  const [isCheckBankMethodOpen, setIsCheckBankMethodOpen] = useState(false);
  const [isWriteOffMethodOpen, setIsWriteOffMethodOpen] = useState(false);
  const [postWriteOffMethod, setPostWriteOffMethod] = useState<WriteOffReasonValue | null>(null);
  const [isPostWriteOffMethodOpen, setIsPostWriteOffMethodOpen] = useState(false);
  const [isPostThirdPartyVendorOpen, setIsPostThirdPartyVendorOpen] = useState(false);
  const [isPostThirdPartyMethodOpen, setIsPostThirdPartyMethodOpen] = useState(false);
  const [thirdPartyPostAmount, setThirdPartyPostAmount] = useState("");
  const [thirdPartyPONumber, setThirdPartyPONumber] = useState("");
  const [thirdPartyClaimNumber, setThirdPartyClaimNumber] = useState("");
  const [arPostAmount, setArPostAmount] = useState("");
  const [arPostPaymentType, setArPostPaymentType] = useState<PostArPaymentType | null>(null);
  const [isArPostRecordCardMethodOpen, setIsArPostRecordCardMethodOpen] = useState(false);
  const [isArPostCheckMethodOpen, setIsArPostCheckMethodOpen] = useState(false);
  const [isArPostWriteOffMethodOpen, setIsArPostWriteOffMethodOpen] = useState(false);
  const [isThirdPartyMethodOpen, setIsThirdPartyMethodOpen] = useState(false);
  const [isThirdPartyVendorOpen, setIsThirdPartyVendorOpen] = useState(false);
  const [finalizeApplied, setFinalizeApplied] = useState(false);
  const [thirdPartyPostComplete, setThirdPartyPostComplete] = useState(false);
  const [postPaymentRouteChoice, setPostPaymentRouteChoice] = useState<PostPaymentRouteChoice | null>(null);
  const [arCreditChoice, setArCreditChoice] = useState<CreditLimitChoice | null>(null);
  const [arCustomCreditAmount, setArCustomCreditAmount] = useState("");
  const [arAccountConfirming, setArAccountConfirming] = useState(false);
  const [arAccountCreating, setArAccountCreating] = useState(false);
  const [arAccountCreated, setArAccountCreated] = useState(false);
  const [showChargeAccountToast, setShowChargeAccountToast] = useState(false);
  const [thirdPartyFinalizeAccount, setThirdPartyFinalizeAccount] = useState<string | null>(null);
  const [isThirdPartyFinalizeAccountOpen, setIsThirdPartyFinalizeAccountOpen] = useState(false);
  const [isPostToMyFleetCenter, setIsPostToMyFleetCenter] = useState(true);
  const [creditMemoApplied, setCreditMemoApplied] = useState(false);
  const [appliedCreditAmount, setAppliedCreditAmount] = useState(0);
  const [isNoteOpen, setIsNoteOpen] = useState(false);
  const [note, setNote] = useState("");

  const amountInputRef = useRef<HTMLInputElement>(null);
  const terminalTriggerRef = useRef<HTMLButtonElement>(null);
  const thirdPartyFinalizeAccountTriggerRef = useRef<HTMLButtonElement>(null);

  // ── Derived state ───────────────────────────────────────────────────────────
  const paymentAmountNumber = parseAmount(amount);
  const preCreditOutstanding = Math.max(0, TOTAL_ORDER_AMOUNT - PAID_TO_DATE - paymentAmountNumber);
  const effectiveCredit =
    paymentType !== "write-off" && creditMemoApplied ? appliedCreditAmount : 0;
  const remainingBalanceNumber = Math.max(0, preCreditOutstanding - effectiveCredit);
  const creditMemoLeftover =
    creditMemoApplied && paymentType !== "write-off"
      ? Math.max(0, AVAILABLE_CREDIT - appliedCreditAmount)
      : 0;
  const paymentAmountFormatted = formatMoney(paymentAmountNumber);
  const remainingBalanceFormatted = formatMoney(remainingBalanceNumber);

  const arPostAmountNumber = parseAmount(arPostAmount);
  const thirdPartyPostAmountNumber = parseAmount(thirdPartyPostAmount);
  const arPostRemainingBalance = Math.max(0, INITIAL_REMAINING_BALANCE - arPostAmountNumber - effectiveCredit);
  const thirdPartyPostRemainingBalance = Math.max(
    0, INITIAL_REMAINING_BALANCE - thirdPartyPostAmountNumber - effectiveCredit,
  );
  const arPostRemainingFormatted = formatMoney(arPostRemainingBalance);
  const thirdPartyPostRemainingFormatted = formatMoney(thirdPartyPostRemainingBalance);

  const finalizationMode: "payment" | "accounts-receivable" | "third-party" =
    paymentType === "accounts-receivable" || paymentType === "third-party"
      ? paymentType
      : "payment";

  const hasAmount = amount.trim() !== "";
  const allKeyedFieldsFilled =
    hasAmount &&
    Object.entries(cardDetails)
      .filter(([field]) => field !== "cardholderName")
      .every(([, v]) => v.trim() !== "");
  const allRecordCardFieldsFilled = hasAmount && recordCardForm.paymentMethod !== null;
  const allCashFieldsFilled = hasAmount;
  const allCheckBankFieldsFilled =
    hasAmount && checkBankForm.checkNumber.trim() !== "" && checkBankForm.paymentMethod !== null;
  const allThirdPartyFieldsFilled = thirdPartyFinalizeAccount !== null;
  const allWriteOffFieldsFilled = hasAmount && writeOffForm.paymentMethod !== null;

  function computeIsDoneDisabled(): boolean {
    if (paymentType === "accounts-receivable") {
      if (arPostPaymentType === null) return true;
      if (arPostAmount.trim() === "" || parseAmount(arPostAmount) <= 0) return true;
      if (arPostPaymentType === "record-card") return recordCardForm.paymentMethod === null;
      if (arPostPaymentType === "check-bank") return checkBankForm.paymentMethod === null;
      if (arPostPaymentType === "write-off") return writeOffForm.paymentMethod === null;
      return false;
    }
    if (paymentType === "third-party") {
      if (postPaymentRouteChoice === null) return true;
      if (thirdPartyPostAmount.trim() === "" || parseAmount(thirdPartyPostAmount) <= 0) return true;
      if (postPaymentRouteChoice === "third-party") return thirdPartyForm.paymentMethod === null;
      if (postPaymentRouteChoice === "write-off") return postWriteOffMethod === null;
      return false;
    }
    if (remainingBalanceNumber > 0) {
      if (postPaymentRouteChoice === null) return true;
      if (postPaymentRouteChoice === "write-off") return postWriteOffMethod === null;
      if (postPaymentRouteChoice === "third-party") return thirdPartyForm.paymentMethod === null;
    }
    return false;
  }

  function computeIsPayNowDisabled(): boolean {
    if (paymentType === "card") return cardEntryMode === "swipe" ? !hasAmount : !allKeyedFieldsFilled;
    if (paymentType === "record-card") return !allRecordCardFieldsFilled;
    if (paymentType === "cash") return !allCashFieldsFilled;
    if (paymentType === "check-bank") return !allCheckBankFieldsFilled;
    if (paymentType === "third-party") return !allThirdPartyFieldsFilled;
    if (paymentType === "write-off") return !allWriteOffFieldsFilled;
    if (paymentType === "accounts-receivable") return !customerHasChargeAccount && !arAccountCreated;
    return true;
  }
  const isPayNowDisabled = computeIsPayNowDisabled();

  // ── Handlers ────────────────────────────────────────────────────────────────
  const updateCardField = (field: keyof typeof EMPTY_CARD_DETAILS, value: string) =>
    setCardDetails((prev) => ({ ...prev, [field]: value }));

  const formatExpirationDate = (raw: string, previous: string): string => {
    const digits = raw.replace(/\D/g, "").slice(0, 4);
    if (digits.length === 0) return "";
    if (digits.length <= 2) {
      const isDeleting = raw.length < previous.length;
      if (digits.length === 2 && !isDeleting) return `${digits}/`;
      return digits;
    }
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  };

  const handlePayNow = () => {
    if (paymentType === "card") {
      if (cardEntryMode === "keyed") { setPaymentComplete(true); }
      else { setShowConfirmModal(true); }
      return;
    }
    if (paymentType === "accounts-receivable" || paymentType === "third-party") {
      if (finalizationEnabled) { setFinalizeApplied(true); }
      else { setPaymentComplete(true); }
      return;
    }
    if (finalizationEnabled) { setFinalizeApplied(true); return; }
    setPaymentComplete(true);
  };

  const handleToggleCreditMemo = () => {
    if (!creditMemoApplied) {
      const currentNum = parseAmount(amount);
      const creditToUse = Math.min(AVAILABLE_CREDIT, currentNum);
      setAppliedCreditAmount(creditToUse);
      setAmount(creditToUse > 0 ? formatMoney(currentNum - creditToUse) : amount);
      setCreditMemoApplied(true);
    } else {
      const currentNum = parseAmount(amount);
      setAmount(formatMoney(currentNum + appliedCreditAmount));
      setAppliedCreditAmount(0);
      setCreditMemoApplied(false);
    }
  };

  const handleClearThirdPartyDetails = () => {
    setThirdPartyFinalizeAccount(null);
    setThirdPartyPONumber("");
    setThirdPartyClaimNumber("");
  };

  const resetToStart = () => {
    setPaymentComplete(false); setThirdPartyPostComplete(false);
    setShowInProgressModal(false); setShowConfirmModal(false);
    setFinalizeApplied(false); setPostPaymentRouteChoice(null);
    setArCreditChoice(null); setArCustomCreditAmount("");
    setArAccountConfirming(false); setArAccountCreating(false);
    setArAccountCreated(false); setShowChargeAccountToast(false);
    setThirdPartyFinalizeAccount(null); setIsThirdPartyFinalizeAccountOpen(false);
    setCreditMemoApplied(false); setAppliedCreditAmount(0);
    setIsNoteOpen(false); setNote(""); setAmount(DEFAULT_PAYMENT_AMOUNT);
    setPaymentType(globalPayEnabled ? "card" : "record-card");
    setCardEntryMode("swipe"); setCardDetails(EMPTY_CARD_DETAILS);
    setRecordCardForm(EMPTY_RECORD_CARD_FORM); setCheckBankForm(EMPTY_CHECK_BANK_FORM);
    setWriteOffForm(EMPTY_WRITE_OFF_FORM); setThirdPartyForm(EMPTY_THIRD_PARTY_FORM);
    setSelectedTerminal(TERMINAL_OPTIONS[0]); setIsTerminalOpen(false);
    setIsPaymentMethodOpen(false); setIsCheckBankMethodOpen(false);
    setIsWriteOffMethodOpen(false); setIsThirdPartyMethodOpen(false);
    setIsThirdPartyVendorOpen(false); setThirdPartyPostAmount("");
    setThirdPartyPONumber(""); setThirdPartyClaimNumber("");
    setArPostAmount(""); setArPostPaymentType(null);
    setIsArPostRecordCardMethodOpen(false); setIsArPostCheckMethodOpen(false);
    setIsArPostWriteOffMethodOpen(false);
  };

  // ── Effects ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!showInProgressModal) return;
    const timer = window.setTimeout(() => {
      setShowInProgressModal(false);
      if (finalizationEnabled) { setFinalizeApplied(true); } else { setPaymentComplete(true); }
    }, MOCK_API_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [showInProgressModal, finalizationEnabled]);

  useEffect(() => {
    if (!arAccountCreating) return;
    const timer = window.setTimeout(() => {
      setArAccountCreating(false); setArAccountCreated(true);
    }, MOCK_API_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [arAccountCreating]);

  useEffect(() => {
    if (!arAccountCreated) return;
    setShowChargeAccountToast(true);
    const timer = window.setTimeout(() => setShowChargeAccountToast(false), TOAST_AUTO_DISMISS_MS);
    return () => window.clearTimeout(timer);
  }, [arAccountCreated]);

  useEffect(() => {
    if (!globalPayEnabled && paymentType === "card") setPaymentType("record-card");
  }, [globalPayEnabled, paymentType]);

  useEffect(() => {
    const input = amountInputRef.current;
    if (!input) return;
    input.focus({ preventScroll: true });
    input.select();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (paymentType === "write-off" && creditMemoApplied) {
      setAmount((prev) => formatMoney(parseAmount(prev) + appliedCreditAmount));
      setAppliedCreditAmount(0); setCreditMemoApplied(false);
    }
  }, [paymentType, creditMemoApplied, appliedCreditAmount]);

  useEffect(() => {
    if (paymentType !== "accounts-receivable") {
      setArCreditChoice(null); setArCustomCreditAmount("");
      setArAccountConfirming(false); setArAccountCreating(false); setArAccountCreated(false);
    }
  }, [paymentType]);

  useEffect(() => {
    if (paymentType === "accounts-receivable" && arCreditChoice === null) setArCreditChoice("default");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paymentType]);

  useEffect(() => {
    if (finalizeApplied && paymentType === "third-party" && postPaymentRouteChoice === null)
      setPostPaymentRouteChoice("third-party");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finalizeApplied]);

  useEffect(() => {
    if (!finalizeApplied) return;
    const defaultAmt = INITIAL_REMAINING_BALANCE > 0 ? INITIAL_REMAINING_BALANCE.toFixed(2) : "";
    if (paymentType === "accounts-receivable") {
      setArPostAmount(defaultAmt);
      setArPostPaymentType(globalPayEnabled ? "card" : "record-card");
    } else if (paymentType === "third-party") {
      setThirdPartyPostAmount(defaultAmt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finalizeApplied]);

  useEffect(() => {
    if (!finalizeApplied) {
      setPostWriteOffMethod(null); setIsPostWriteOffMethodOpen(false);
      setIsPostThirdPartyVendorOpen(false); setIsPostThirdPartyMethodOpen(false);
      setThirdPartyForm(EMPTY_THIRD_PARTY_FORM); setThirdPartyPostAmount("");
      setThirdPartyPONumber(""); setThirdPartyClaimNumber("");
      setIsPostToMyFleetCenter(true); setArPostAmount(""); setArPostPaymentType(null);
      setIsArPostRecordCardMethodOpen(false); setIsArPostCheckMethodOpen(false);
      setIsArPostWriteOffMethodOpen(false);
    }
  }, [finalizeApplied]);

  useEffect(() => {
    if (paymentType !== "third-party") {
      setThirdPartyFinalizeAccount(null); setIsThirdPartyFinalizeAccountOpen(false);
    }
  }, [paymentType]);

  useEffect(() => {
    if (!canOpenArAccount) {
      setArCreditChoice(null); setArCustomCreditAmount("");
      setArAccountConfirming(false); setArAccountCreating(false); setArAccountCreated(false);
    }
  }, [canOpenArAccount]);

  // ── Success screens ─────────────────────────────────────────────────────────
  if (thirdPartyPostComplete) {
    const successMethod: SuccessMethod =
      postPaymentRouteChoice === "write-off" ? "write-off" : "third-party";
    return (
      <PaymentSuccessPanel
        paymentAmount={thirdPartyPostAmount || "0.00"}
        remainingBalance={thirdPartyPostRemainingFormatted}
        method={successMethod}
        onClose={onClose}
        onDone={onClose}
      />
    );
  }

  if (paymentComplete) {
    const SUCCESS_METHOD_MAP: Record<PaymentType, SuccessMethod> = {
      cash: "cash", "record-card": "record-card", "check-bank": "check",
      "third-party": "third-party", "write-off": "write-off",
      "accounts-receivable": "third-party", card: "card",
    };
    return (
      <PaymentSuccessPanel
        paymentAmount={paymentAmountFormatted}
        remainingBalance={remainingBalanceFormatted}
        method={SUCCESS_METHOD_MAP[paymentType]}
        onClose={onClose}
        onDone={onClose}
      />
    );
  }

  // ── Main render ─────────────────────────────────────────────────────────────
  return (
    <>
      <div className="relative flex w-full max-w-[860px] max-h-[90vh] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/5 dark:bg-zinc-900">
        {/* Close */}
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 flex h-7 w-7 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-zinc-800"
        >
          <X size={16} strokeWidth={1.5} />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 px-6 pb-4 pt-6">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
            {finalizationEnabled ? "Payment/Finalization" : "Payment"}
          </h2>
          <span className="inline-flex h-6 items-center rounded-full bg-blue-50/80 px-2.5 text-xs font-semibold tabular-nums text-blue-700 ring-1 ring-inset ring-blue-200/70">
            RO# 10273
          </span>
          <span className="inline-flex h-6 items-center rounded-full bg-violet-50/80 px-2.5 text-xs font-semibold text-violet-700 ring-1 ring-inset ring-violet-200/70">
            Jake Paul
          </span>
          <EmailCopyPill email="jake.paul@example.com" />
          <PhoneCopyPill phone="+1 (555) 012-3456" />
        </div>

        <hr className="border-slate-200/70 dark:border-zinc-700" />

        {/* Scrollable body */}
        <div className="flex flex-1 flex-col overflow-y-auto">
          {/* ── Finalization: 3rd Party post-payment ── */}
          {finalizationEnabled && finalizeApplied && paymentType === "third-party" ? (
            <>
              <FinalizationSuccessBanner via="3rd Party" />
              <div className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 px-6 pt-4 pb-3 shadow-[0_2px_8px_rgba(0,0,0,0.06)] dark:border-zinc-700 dark:bg-zinc-800">
                <div className="flex items-center gap-4">
                  <div className="flex w-[350px] flex-col gap-2">
                    <label htmlFor="tp-post-amount" className="text-xs font-semibold text-slate-900 dark:text-zinc-50">
                      Payment Amount<span className="text-teal-700">*</span>
                    </label>
                    <div className="flex h-[60px] items-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 shadow-sm transition focus-within:border-teal-700 focus-within:ring-2 focus-within:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-900">
                      <span className="text-[36px] font-semibold tracking-tight text-slate-900 dark:text-zinc-50">$</span>
                      <input
                        id="tp-post-amount"
                        type="text"
                        inputMode="decimal"
                        value={thirdPartyPostAmount}
                        onChange={(e) => setThirdPartyPostAmount(e.target.value)}
                        onFocus={(e) => e.target.select()}
                        placeholder="0.00"
                        className="flex-1 bg-transparent text-[36px] font-semibold tracking-tight tabular-nums text-slate-900 placeholder:font-medium placeholder:text-slate-400 focus:outline-none dark:text-zinc-50"
                      />
                    </div>
                    <div aria-live="polite" className="text-xs">
                      <span className="text-slate-500 dark:text-zinc-400">
                        Remaining Balance{" "}
                        <span className="font-semibold tabular-nums text-slate-900 dark:text-zinc-50">
                          ${thirdPartyPostRemainingFormatted}
                        </span>
                      </span>
                    </div>
                  </div>
                  {AVAILABLE_CREDIT > 0 && (
                    <CreditMemoToggle
                      applied={creditMemoApplied}
                      onToggle={handleToggleCreditMemo}
                      available={AVAILABLE_CREDIT}
                      leftover={creditMemoLeftover}
                      effective={effectiveCredit}
                    />
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-4 px-6 pb-6 pt-4">
                <label className="text-xs font-semibold text-slate-900 dark:text-zinc-50">Payment Method</label>
                <div className="grid grid-cols-3 gap-1.5">
                  <PaymentTypeTile label="3rd Party Payment" selected={postPaymentRouteChoice === "third-party"} onClick={() => setPostPaymentRouteChoice("third-party")} />
                  <PaymentTypeTile label="Write Off" selected={postPaymentRouteChoice === "write-off"} onClick={() => setPostPaymentRouteChoice("write-off")} />
                </div>
                {postPaymentRouteChoice === "write-off" && (
                  <div className="flex w-[340px] flex-col gap-2 pt-2">
                    <label className="text-xs font-semibold text-slate-900 dark:text-zinc-50">Write-off Reason</label>
                    <WriteOffReasonSelect
                      value={postWriteOffMethod}
                      onChange={(v) => setPostWriteOffMethod(v)}
                      open={isPostWriteOffMethodOpen}
                      onOpenChange={setIsPostWriteOffMethodOpen}
                      placeholder="Select reason"
                    />
                  </div>
                )}
              </div>

              {postPaymentRouteChoice === "third-party" && (
                <div className="px-6 pb-6 pt-2">
                  <ThirdPartyForm
                    value={thirdPartyForm}
                    onChange={setThirdPartyForm}
                    methodOpen={isPostThirdPartyMethodOpen}
                    onMethodOpenChange={setIsPostThirdPartyMethodOpen}
                    vendorOpen={isPostThirdPartyVendorOpen}
                    onVendorOpenChange={setIsPostThirdPartyVendorOpen}
                  />
                </div>
              )}
            </>

          ) : finalizationEnabled && finalizeApplied && paymentType === "accounts-receivable" ? (
            /* ── Finalization: AR post-payment ── */
            <>
              <FinalizationSuccessBanner via="Accounts Receivable" />
              <div className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 px-6 pt-4 pb-3 shadow-[0_2px_8px_rgba(0,0,0,0.06)] dark:border-zinc-700 dark:bg-zinc-800">
                <div className="flex items-center gap-4">
                  <div className="flex w-[350px] flex-col gap-2">
                    <label htmlFor="ar-post-amount" className="text-xs font-semibold text-slate-900 dark:text-zinc-50">
                      Payment Amount<span className="text-teal-700">*</span>
                    </label>
                    <div className="flex h-[60px] items-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 shadow-sm transition focus-within:border-teal-700 focus-within:ring-2 focus-within:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-900">
                      <span className="text-[36px] font-semibold tracking-tight text-slate-900 dark:text-zinc-50">$</span>
                      <input
                        id="ar-post-amount"
                        type="text"
                        inputMode="decimal"
                        value={arPostAmount}
                        onChange={(e) => setArPostAmount(e.target.value)}
                        onFocus={(e) => e.target.select()}
                        placeholder="0.00"
                        className="flex-1 bg-transparent text-[36px] font-semibold tracking-tight tabular-nums text-slate-900 placeholder:font-medium placeholder:text-slate-400 focus:outline-none dark:text-zinc-50"
                      />
                    </div>
                    <div aria-live="polite" className="text-xs">
                      <span className="text-slate-500 dark:text-zinc-400">
                        Remaining Balance{" "}
                        <span className="font-semibold tabular-nums text-slate-900 dark:text-zinc-50">${arPostRemainingFormatted}</span>
                      </span>
                    </div>
                  </div>
                  {AVAILABLE_CREDIT > 0 && (
                    <CreditMemoToggle applied={creditMemoApplied} onToggle={handleToggleCreditMemo} available={AVAILABLE_CREDIT} leftover={creditMemoLeftover} effective={effectiveCredit} />
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-4 px-6 pb-6 pt-4">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-slate-900 dark:text-zinc-50">Payment Method</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {globalPayEnabled && <PaymentTypeTile label="Card Payment" selected={arPostPaymentType === "card"} onClick={() => setArPostPaymentType("card")} />}
                    <PaymentTypeTile label="Record Card Payment" selected={arPostPaymentType === "record-card"} onClick={() => setArPostPaymentType("record-card")} />
                    <PaymentTypeTile label="Cash Payment" selected={arPostPaymentType === "cash"} onClick={() => setArPostPaymentType("cash")} />
                    <PaymentTypeTile label="Check/Bank" selected={arPostPaymentType === "check-bank"} onClick={() => setArPostPaymentType("check-bank")} />
                    <PaymentTypeTile label="Write Off" selected={arPostPaymentType === "write-off"} onClick={() => setArPostPaymentType("write-off")} />
                  </div>
                </div>

                <hr className="border-slate-100 dark:border-zinc-800" />

                {arPostPaymentType === "card" && (
                  <CardDetailsSection
                    cardEntryMode={cardEntryMode}
                    setCardEntryMode={setCardEntryMode}
                    cardDetails={cardDetails}
                    updateCardField={updateCardField}
                    formatExpirationDate={formatExpirationDate}
                    isTerminalOpen={isTerminalOpen}
                    setIsTerminalOpen={setIsTerminalOpen}
                    selectedTerminal={selectedTerminal}
                    setSelectedTerminal={setSelectedTerminal}
                    terminalTriggerRef={terminalTriggerRef}
                    idSuffix="-ar"
                  />
                )}
                {arPostPaymentType === "record-card" && (
                  <RecordCardPaymentForm value={recordCardForm} onChange={setRecordCardForm} methodOpen={isArPostRecordCardMethodOpen} onMethodOpenChange={setIsArPostRecordCardMethodOpen} />
                )}
                {arPostPaymentType === "check-bank" && (
                  <CheckBankForm value={checkBankForm} onChange={setCheckBankForm} methodOpen={isArPostCheckMethodOpen} onMethodOpenChange={setIsArPostCheckMethodOpen} />
                )}
                {arPostPaymentType === "write-off" && (
                  <div className="flex w-[340px] flex-col gap-2">
                    <label className="text-xs font-semibold text-slate-900 dark:text-zinc-50">Write-off Reason</label>
                    <WriteOffReasonSelect
                      value={writeOffForm.paymentMethod}
                      onChange={(v) => setWriteOffForm((prev) => ({ ...prev, paymentMethod: v }))}
                      open={isArPostWriteOffMethodOpen}
                      onOpenChange={setIsArPostWriteOffMethodOpen}
                      placeholder="Select reason"
                    />
                  </div>
                )}
              </div>
            </>

          ) : finalizationEnabled && finalizeApplied ? (
            /* ── Post-payment routing panel ── */
            <div className="px-6 py-6">
              <PostPaymentPanel
                paymentAmount={paymentAmountFormatted}
                paymentType={paymentType}
                cardEntryMode={cardEntryMode}
                remainingBalance={remainingBalanceNumber}
                routeChoice={postPaymentRouteChoice}
                onRouteChoose={setPostPaymentRouteChoice}
                thirdPartyForm={thirdPartyForm}
                onThirdPartyFormChange={setThirdPartyForm}
                isPostThirdPartyVendorOpen={isPostThirdPartyVendorOpen}
                onPostThirdPartyVendorOpenChange={setIsPostThirdPartyVendorOpen}
                isPostThirdPartyMethodOpen={isPostThirdPartyMethodOpen}
                onPostThirdPartyMethodOpenChange={setIsPostThirdPartyMethodOpen}
                postWriteOffMethod={postWriteOffMethod}
                onPostWriteOffMethodChange={setPostWriteOffMethod}
                isPostWriteOffMethodOpen={isPostWriteOffMethodOpen}
                onPostWriteOffMethodOpenChange={setIsPostWriteOffMethodOpen}
                thirdPartyPostAmount={thirdPartyPostAmount}
                onThirdPartyPostAmountChange={setThirdPartyPostAmount}
                thirdPartyPONumber={thirdPartyPONumber}
                onThirdPartyPONumberChange={setThirdPartyPONumber}
                thirdPartyClaimNumber={thirdPartyClaimNumber}
                onThirdPartyClaimNumberChange={setThirdPartyClaimNumber}
              />
            </div>

          ) : (
            /* ── Main payment form ── */
            <>
              {/* Finalization mode segmented control */}
              {finalizationEnabled && (
                <div className="border-b border-slate-200 bg-white px-6 py-3 dark:border-zinc-700 dark:bg-zinc-900">
                  <div className="flex w-full gap-0.5 rounded-lg bg-slate-100 p-0.5 dark:bg-zinc-800">
                    {(
                      [
                        { label: "Payment", key: "payment" },
                        { label: "Accounts Receivable", key: "accounts-receivable" },
                        { label: "3rd Party", key: "third-party" },
                      ] as const
                    ).map(({ label, key }) => (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={finalizationMode === key}
                        onClick={() =>
                          setPaymentType(
                            key === "payment"
                              ? globalPayEnabled ? "card" : "record-card"
                              : key,
                          )
                        }
                        className={cn(
                          "flex h-9 flex-1 items-center justify-center rounded-md px-4 text-sm transition",
                          finalizationMode === key
                            ? "bg-white font-semibold text-teal-700 shadow-sm dark:bg-zinc-700"
                            : "bg-slate-100 font-medium text-slate-500 hover:text-slate-700 dark:bg-zinc-800 dark:text-zinc-400",
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Sticky amount band */}
              {(!finalizationEnabled || finalizationMode === "payment") && (
                <div className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 px-6 pt-4 pb-3 shadow-[0_2px_8px_rgba(0,0,0,0.06)] dark:border-zinc-700 dark:bg-zinc-800">
                  <div className="flex items-center gap-4">
                    <div className="flex w-[350px] flex-col gap-2">
                      <label htmlFor="payment-amount" className="text-xs font-semibold text-slate-900 dark:text-zinc-50">
                        Payment Amount<span className="text-teal-700">*</span>
                      </label>
                      <div className="flex h-[60px] items-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 shadow-sm transition focus-within:border-teal-700 focus-within:ring-2 focus-within:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-900">
                        <span className="text-[36px] font-semibold tracking-tight text-slate-900 dark:text-zinc-50">$</span>
                        <input
                          ref={amountInputRef}
                          id="payment-amount"
                          type="text"
                          inputMode="decimal"
                          value={amount}
                          onChange={(e) => setAmount(e.target.value)}
                          onFocus={(e) => e.target.select()}
                          placeholder="0.00"
                          className="flex-1 bg-transparent text-[36px] font-semibold tracking-tight tabular-nums text-slate-900 placeholder:font-medium placeholder:text-slate-400 focus:outline-none dark:text-zinc-50"
                        />
                      </div>
                      <div aria-live="polite" className="text-xs">
                        <span className="text-slate-500 dark:text-zinc-400">
                          Remaining Balance{" "}
                          <span className="font-semibold tabular-nums text-slate-900 dark:text-zinc-50">${remainingBalanceFormatted}</span>
                        </span>
                      </div>
                    </div>
                    {paymentType !== "write-off" && AVAILABLE_CREDIT > 0 && (
                      <CreditMemoToggle applied={creditMemoApplied} onToggle={handleToggleCreditMemo} available={AVAILABLE_CREDIT} leftover={creditMemoLeftover} effective={effectiveCredit} />
                    )}
                  </div>
                </div>
              )}

              {/* Payment type + form */}
              <div className="flex flex-col gap-3 px-6 pb-6 pt-4">
                {(!finalizationEnabled || finalizationMode === "payment") && (
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold text-slate-900 dark:text-zinc-50">Payment Type</label>
                    <div className="flex gap-1.5">
                      {globalPayEnabled && (
                        <PaymentTypeTile label="Card Payment" selected={paymentType === "card"} onClick={() => setPaymentType("card")} />
                      )}
                      <PaymentTypeTile label="Record Card Payment" selected={paymentType === "record-card"} onClick={() => setPaymentType("record-card")} />
                      <PaymentTypeTile label="Cash Payment" selected={paymentType === "cash"} onClick={() => setPaymentType("cash")} />
                      <PaymentTypeTile label="Check/Bank" selected={paymentType === "check-bank"} onClick={() => setPaymentType("check-bank")} />
                    </div>
                  </div>
                )}

                {(!finalizationEnabled || finalizationMode === "payment") && (
                  <hr className="border-slate-100 dark:border-zinc-800" />
                )}

                {paymentType === "card" && (
                  <CardDetailsSection
                    cardEntryMode={cardEntryMode}
                    setCardEntryMode={setCardEntryMode}
                    cardDetails={cardDetails}
                    updateCardField={updateCardField}
                    formatExpirationDate={formatExpirationDate}
                    isTerminalOpen={isTerminalOpen}
                    setIsTerminalOpen={setIsTerminalOpen}
                    selectedTerminal={selectedTerminal}
                    setSelectedTerminal={setSelectedTerminal}
                    terminalTriggerRef={terminalTriggerRef}
                  />
                )}

                {paymentType === "record-card" && (
                  <RecordCardPaymentForm value={recordCardForm} onChange={setRecordCardForm} methodOpen={isPaymentMethodOpen} onMethodOpenChange={setIsPaymentMethodOpen} />
                )}

                {paymentType === "check-bank" && (
                  <CheckBankForm value={checkBankForm} onChange={setCheckBankForm} methodOpen={isCheckBankMethodOpen} onMethodOpenChange={setIsCheckBankMethodOpen} />
                )}

                {paymentType === "third-party" && (
                  <>
                    {finalizationEnabled && (
                      <div className="flex items-start gap-2 rounded-lg bg-blue-50 px-4 py-3">
                        <AlertTriangle size={14} strokeWidth={1.5} className="mt-0.5 shrink-0 text-blue-500" aria-hidden />
                        <span className="text-xs font-medium text-blue-700">
                          Selecting 3rd Party will lock this Repair Order. The balance will not be reduced — it will be settled through the 3rd party payment step after finalization.
                        </span>
                      </div>
                    )}
                    <ThirdPartyAccountForm
                      triggerRef={thirdPartyFinalizeAccountTriggerRef}
                      account={thirdPartyFinalizeAccount}
                      isAccountOpen={isThirdPartyFinalizeAccountOpen}
                      onAccountOpenChange={setIsThirdPartyFinalizeAccountOpen}
                      onAccountSelect={setThirdPartyFinalizeAccount}
                      poNumber={thirdPartyPONumber}
                      onPoNumberChange={setThirdPartyPONumber}
                      claimNumber={thirdPartyClaimNumber}
                      onClaimNumberChange={setThirdPartyClaimNumber}
                      isPostToMyFleetCenter={isPostToMyFleetCenter}
                      onIsPostToMyFleetCenterChange={setIsPostToMyFleetCenter}
                      onClear={handleClearThirdPartyDetails}
                    />
                  </>
                )}

                {paymentType === "write-off" && (
                  <WriteOffForm value={writeOffForm} onChange={setWriteOffForm} methodOpen={isWriteOffMethodOpen} onMethodOpenChange={setIsWriteOffMethodOpen} />
                )}

                {paymentType === "accounts-receivable" && (
                  <>
                    <div className="flex items-start gap-2 rounded-lg bg-blue-50 px-4 py-3">
                      <AlertTriangle size={14} strokeWidth={1.5} className="mt-0.5 shrink-0 text-blue-500" aria-hidden />
                      <span className="text-xs font-medium text-blue-700">
                        Selecting Accounts Receivable will lock this Repair Order. The balance will not be reduced — it will remain outstanding until settled.
                      </span>
                    </div>

                    {INITIAL_REMAINING_BALANCE > DEFAULT_CHARGE_ACCOUNT_CREDIT_LIMIT &&
                      !customerHasChargeAccount && !arAccountCreated && (
                      <div role="alert" aria-live="polite" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
                        <AlertTriangle size={14} strokeWidth={1.5} className="mt-0.5 shrink-0 text-red-500" aria-hidden />
                        <span className="text-xs font-medium text-red-700">
                          The remaining balance (${formatMoney(INITIAL_REMAINING_BALANCE)}) exceeds the account&apos;s credit limit (${formatMoney(DEFAULT_CHARGE_ACCOUNT_CREDIT_LIMIT)}). Please adjust the credit limit or select a different payment method.
                        </span>
                      </div>
                    )}

                    {(customerHasChargeAccount || arAccountCreated) ? null : canOpenArAccount ? (
                      <SendToArSubFlow
                        creditChoice={arCreditChoice}
                        onCreditChoose={setArCreditChoice}
                        customAmount={arCustomCreditAmount}
                        onCustomAmountChange={setArCustomCreditAmount}
                        defaultIsUnlimited={arDefaultCreditIsUnlimited}
                        accountConfirming={arAccountConfirming}
                        accountCreating={arAccountCreating}
                        accountCreated={arAccountCreated}
                        canCreate={
                          arCreditChoice === "default" ||
                          (arCreditChoice === "custom" && arCustomCreditAmount.trim() !== "")
                        }
                        onCreate={() => setArAccountConfirming(true)}
                        onBack={() => setArAccountConfirming(false)}
                        onProceed={() => { setArAccountConfirming(false); setArAccountCreating(true); }}
                        standalone
                      />
                    ) : (
                      <div role="alert" aria-live="polite" className="flex items-start gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                        <AlertTriangle size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden />
                        <span>
                          You don&apos;t have permission to open a charge account. Ask a tenant admin to enable AR accounts for your user before using Accounts Receivable.
                        </span>
                      </div>
                    )}
                  </>
                )}

                {paymentType !== "cash" && paymentType !== "accounts-receivable" && paymentType !== "third-party" && (
                  <hr className="border-slate-100 dark:border-zinc-800" />
                )}

                {/* Add Note */}
                {paymentType !== "accounts-receivable" && paymentType !== "third-party" && (
                  isNoteOpen ? (
                    <div className="flex flex-col gap-1">
                      <textarea
                        autoFocus
                        rows={2}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); setIsNoteOpen(false); }
                        }}
                        onBlur={() => { if (!note.trim()) setIsNoteOpen(false); }}
                        placeholder="Type your message here."
                        className="min-h-[56px] w-full resize-y rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
                      />
                      {note.trim() && (
                        <button
                          type="button"
                          onClick={() => { setNote(""); setIsNoteOpen(false); }}
                          className="self-end text-xs text-slate-400 hover:text-red-500 hover:underline focus:outline-none"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  ) : note.trim() ? (
                    <div className="flex items-start justify-between gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800">
                      <p className="flex-1 cursor-pointer text-xs text-slate-900 dark:text-zinc-50" onClick={() => setIsNoteOpen(true)}>
                        {note}
                      </p>
                      <button
                        type="button"
                        onClick={() => { setNote(""); setIsNoteOpen(false); }}
                        className="shrink-0 text-xs text-slate-400 hover:text-red-500 focus:outline-none"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsNoteOpen(true)}
                      className="inline-flex w-fit items-center gap-1 text-xs font-medium text-teal-700 hover:underline"
                    >
                      <Plus size={12} strokeWidth={2} />
                      Add Note
                    </button>
                  )
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <footer className="flex h-[60px] items-center justify-end gap-4 border-t border-slate-200/70 bg-white px-6 dark:border-zinc-700 dark:bg-zinc-900">
          <button
            type="button"
            onClick={resetToStart}
            className="text-xs font-medium text-slate-700 underline-offset-4 hover:underline focus:underline focus:outline-none dark:text-zinc-300"
          >
            Cancel
          </button>
          {finalizationEnabled && finalizeApplied ? (
            <AppButton
              text={
                paymentType === "accounts-receivable"
                  ? arPostPaymentType === "card" && cardEntryMode === "swipe"
                    ? "Process Card Payment"
                    : arPostPaymentType === "write-off"
                      ? "Write Off"
                      : "Apply Payment"
                  : remainingBalanceNumber === 0 && paymentType !== "third-party"
                    ? "Finalize this RO"
                    : "Done"
              }
              onPress={computeIsDoneDisabled() ? undefined : (
                paymentType === "third-party"
                  ? () => setThirdPartyPostComplete(true)
                  : resetToStart
              )}
              buttonStyle="primary"
              buttonType="filled"
            />
          ) : (
            <AppButton
              text={
                paymentType === "card" && cardEntryMode === "swipe"
                  ? "Process Card Payment"
                  : paymentType === "write-off"
                    ? "Write Off"
                    : finalizationEnabled && (paymentType === "accounts-receivable" || paymentType === "third-party")
                      ? "Finalize"
                      : "Apply Payment"
              }
              onPress={isPayNowDisabled ? undefined : handlePayNow}
              buttonStyle="primary"
              buttonType="filled"
            />
          )}
        </footer>
      </div>

      {/* Sub-modals (portaled above the dialog backdrop) */}
      {showConfirmModal && createPortal(
        <div className="fixed inset-0 z-[60] flex items-center justify-center">
          <button type="button" aria-label="Close confirmation" onClick={() => setShowConfirmModal(false)} className="absolute inset-0 bg-black/40" />
          <div className="relative">
            <ConfirmPaymentModal
              paymentAmount={paymentAmountFormatted}
              paymentStatus="Unpaid"
              newRemainingBalance={remainingBalanceFormatted}
              onClose={() => setShowConfirmModal(false)}
              onConfirm={() => { setShowConfirmModal(false); setShowInProgressModal(true); }}
            />
          </div>
        </div>,
        document.body,
      )}

      {showInProgressModal && createPortal(
        <div className="fixed inset-0 z-[60] flex items-center justify-center">
          <button type="button" aria-label="Close payment in progress" onClick={() => setShowInProgressModal(false)} className="absolute inset-0 bg-black/40" />
          <div className="relative">
            <PaymentInProgressModal
              paymentAmount={paymentAmountFormatted}
              paymentStatus="In Progress"
              onClose={() => setShowInProgressModal(false)}
              onCancelPayment={() => setShowInProgressModal(false)}
            />
          </div>
        </div>,
        document.body,
      )}

      {showChargeAccountToast && (
        <ChargeAccountCreatedToast onDismiss={() => setShowChargeAccountToast(false)} />
      )}
    </>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function FinalizationSuccessBanner({ via }: { via: "3rd Party" | "Accounts Receivable" }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-200 bg-teal-50 px-6 py-3 dark:border-zinc-700 dark:bg-teal-900/20">
      <span className="text-sm font-medium text-teal-700">
        This Repair Order has been finalized and locked via <span className="font-semibold">{via}</span>.
      </span>
      <span className="inline-flex h-7 items-center rounded-md bg-teal-100 px-2.5 text-xs font-semibold text-teal-700 dark:bg-teal-900/40">
        Finalized
      </span>
    </div>
  );
}

interface CreditMemoToggleProps {
  applied: boolean;
  onToggle: () => void;
  available: number;
  leftover: number;
  effective: number;
}

function CreditMemoToggle({ applied, onToggle, available, leftover, effective }: CreditMemoToggleProps) {
  return (
    <label
      htmlFor="credit-memo-toggle"
      className={cn(
        "flex h-12 cursor-pointer items-center gap-3 rounded-xl border px-3 transition",
        applied
          ? "border-slate-200 bg-white shadow-sm dark:border-zinc-700 dark:bg-zinc-900"
          : "border-slate-200 bg-slate-100/80 hover:border-slate-300 hover:bg-slate-100 dark:border-zinc-700 dark:bg-zinc-800",
      )}
    >
      <button
        id="credit-memo-toggle"
        type="button"
        role="switch"
        aria-checked={applied}
        aria-label="Apply credit memo"
        onClick={onToggle}
        className={cn(
          "relative flex h-[18px] w-[33px] shrink-0 items-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700/40 focus-visible:ring-offset-2",
          applied ? "bg-teal-700" : "bg-slate-300",
        )}
      >
        <span className={cn("inline-block h-[15px] w-[15px] translate-x-[1.5px] rounded-full bg-white shadow transition-transform", applied && "translate-x-[16.5px]")} />
      </button>
      <div className="flex flex-col">
        <span className="text-xs font-semibold leading-tight text-slate-700 dark:text-zinc-200">
          {applied ? "Credit Memo Applied" : "Apply Credit Memo"}
        </span>
        <span className="text-[11px] leading-tight text-slate-500 dark:text-zinc-400">
          {!applied ? (
            <><span className="font-semibold tabular-nums text-fuchsia-800">${formatMoney(available)}</span> available</>
          ) : leftover > 0 ? (
            <><span className="font-semibold tabular-nums text-fuchsia-800">${formatMoney(leftover)}</span> remaining credit memo</>
          ) : (
            <><span className="font-semibold tabular-nums text-fuchsia-800">${formatMoney(effective)}</span> applied</>
          )}
        </span>
      </div>
    </label>
  );
}

interface PaymentTypeTileProps {
  label: string;
  selected: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
}

function PaymentTypeTile({ label, selected, onClick, icon }: PaymentTypeTileProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border px-2 text-xs transition",
        selected
          ? "border-teal-500 bg-white font-semibold text-teal-700 shadow-[-1px_-1px_4px_rgba(255,255,255,0.7),2px_2px_6px_rgba(0,0,0,0.08)] dark:bg-zinc-800"
          : "border-slate-200 bg-slate-100 font-medium text-slate-600 hover:bg-slate-200 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700",
      )}
    >
      {icon}
      {label}
    </button>
  );
}

interface CardDetailsSectionProps {
  cardEntryMode: CardEntryMode;
  setCardEntryMode: (mode: CardEntryMode) => void;
  cardDetails: typeof EMPTY_CARD_DETAILS;
  updateCardField: (field: keyof typeof EMPTY_CARD_DETAILS, value: string) => void;
  formatExpirationDate: (raw: string, previous: string) => string;
  isTerminalOpen: boolean;
  setIsTerminalOpen: (open: boolean) => void;
  selectedTerminal: string;
  setSelectedTerminal: (t: string) => void;
  terminalTriggerRef: React.RefObject<HTMLButtonElement | null>;
  idSuffix?: string;
}

function CardDetailsSection({
  cardEntryMode, setCardEntryMode, cardDetails, updateCardField,
  formatExpirationDate, isTerminalOpen, setIsTerminalOpen,
  selectedTerminal, setSelectedTerminal, terminalTriggerRef, idSuffix = "",
}: CardDetailsSectionProps) {
  const s = idSuffix;
  return (
    <>
      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-slate-900 dark:text-zinc-50">Card Details</label>
        <div role="tablist" aria-label="Card entry mode" className="flex w-[340px] gap-0.5 rounded-lg bg-slate-100 p-0.5 dark:bg-zinc-800">
          {(["swipe", "keyed"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="tab"
              aria-selected={cardEntryMode === mode}
              onClick={() => setCardEntryMode(mode)}
              className={cn(
                "h-9 flex-1 rounded-md text-xs transition",
                cardEntryMode === mode
                  ? "bg-white font-semibold text-teal-700 shadow-sm dark:bg-zinc-700"
                  : "font-medium text-slate-500 hover:text-slate-700 dark:text-zinc-400",
              )}
            >
              {mode === "swipe" ? "Swipe Card" : "Keyed Entry"}
            </button>
          ))}
        </div>
      </div>

      {cardEntryMode === "swipe" ? (
        <div className="flex w-[340px] flex-col gap-2">
          <label className="text-xs font-semibold text-slate-900 dark:text-zinc-50">
            Terminal<span className="text-teal-700">*</span>
          </label>
          <button
            ref={terminalTriggerRef}
            type="button"
            onClick={() => setIsTerminalOpen(!isTerminalOpen)}
            className="flex h-10 w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 text-slate-900 shadow-sm focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
          >
            <span className="text-sm font-medium">{selectedTerminal}</span>
            <ChevronDown size={16} strokeWidth={1.5} className={cn("transition-transform duration-150", isTerminalOpen && "rotate-180")} />
          </button>
          {isTerminalOpen && createPortal(
            <>
              <div className="fixed inset-0 z-[9998]" onClick={() => setIsTerminalOpen(false)} />
              <ul
                className="fixed z-[9999] overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
                style={(() => {
                  const r = terminalTriggerRef.current?.getBoundingClientRect();
                  return r ? { top: r.bottom + 4, left: r.left, width: r.width } : {};
                })()}
              >
                {TERMINAL_OPTIONS.map((t) => (
                  <li key={t}>
                    <button
                      type="button"
                      onClick={() => { setSelectedTerminal(t); setIsTerminalOpen(false); }}
                      className={cn(
                        "flex w-full items-center px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-zinc-800",
                        selectedTerminal === t ? "font-semibold text-teal-700" : "font-medium text-slate-900 dark:text-zinc-50",
                      )}
                    >
                      {t}
                    </button>
                  </li>
                ))}
              </ul>
            </>,
            document.body,
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex items-end gap-8">
            <div className="flex w-[340px] flex-col gap-2">
              <label htmlFor={`card-number${s}`} className="text-xs font-semibold text-slate-900 dark:text-zinc-50">
                Card Number<span className="text-teal-700">*</span>
              </label>
              <input id={`card-number${s}`} type="text" inputMode="numeric" autoComplete="off" placeholder="0000 0000 0000 0000" value={cardDetails.cardNumber} onChange={(e) => updateCardField("cardNumber", e.target.value)} className={inputClass} />
            </div>
            <div className="flex flex-1 flex-col gap-2">
              <label htmlFor={`card-expiration${s}`} className="text-xs font-semibold text-slate-900 dark:text-zinc-50">
                Expiration Date<span className="text-teal-700">*</span>
              </label>
              <input id={`card-expiration${s}`} type="text" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YY" maxLength={5} value={cardDetails.expirationDate} onChange={(e) => updateCardField("expirationDate", formatExpirationDate(e.target.value, cardDetails.expirationDate))} className={inputClass} />
            </div>
            <div className="flex flex-1 flex-col gap-2">
              <label htmlFor={`card-cvv${s}`} className="text-xs font-semibold text-slate-900 dark:text-zinc-50">
                CVV<span className="text-teal-700">*</span>
              </label>
              <input id={`card-cvv${s}`} type="text" inputMode="numeric" autoComplete="cc-csc" placeholder="123" value={cardDetails.cvv} onChange={(e) => updateCardField("cvv", e.target.value)} className={inputClass} />
            </div>
          </div>
          <div className="flex w-[340px] flex-col gap-2">
            <label htmlFor={`cardholder-name${s}`} className="text-xs font-semibold text-slate-900 dark:text-zinc-50">Cardholder Name</label>
            <input id={`cardholder-name${s}`} type="text" autoComplete="cc-name" placeholder="Full name on card" value={cardDetails.cardholderName} onChange={(e) => updateCardField("cardholderName", e.target.value)} className={inputClass} />
          </div>
          <hr className="border-slate-100 dark:border-zinc-800" />
          <div className="flex flex-col gap-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">Billing Address</div>
            <div className="flex items-end gap-8">
              <div className="flex flex-1 flex-col gap-2">
                <label htmlFor={`street-address${s}`} className="text-xs font-semibold text-slate-900 dark:text-zinc-50">
                  Street Address<span className="text-teal-700">*</span>
                </label>
                <input id={`street-address${s}`} type="text" autoComplete="billing street-address" placeholder="123 Main St" value={cardDetails.streetAddress} onChange={(e) => updateCardField("streetAddress", e.target.value)} className={inputClass} />
              </div>
              <div className="flex w-[176px] flex-col gap-2">
                <label htmlFor={`zip-code${s}`} className="text-xs font-semibold text-slate-900 dark:text-zinc-50">
                  ZIP / PIN code<span className="text-teal-700">*</span>
                </label>
                <input id={`zip-code${s}`} type="text" autoComplete="billing postal-code" placeholder="12345" value={cardDetails.zipCode} onChange={(e) => updateCardField("zipCode", e.target.value)} className={inputClass} />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

interface ThirdPartyAccountFormProps {
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  account: string | null;
  isAccountOpen: boolean;
  onAccountOpenChange: (open: boolean) => void;
  onAccountSelect: (account: string) => void;
  poNumber: string;
  onPoNumberChange: (value: string) => void;
  claimNumber: string;
  onClaimNumberChange: (value: string) => void;
  isPostToMyFleetCenter: boolean;
  onIsPostToMyFleetCenterChange: (value: boolean) => void;
  onClear: () => void;
}

function ThirdPartyAccountForm({
  triggerRef, account, isAccountOpen, onAccountOpenChange, onAccountSelect,
  poNumber, onPoNumberChange, claimNumber, onClaimNumberChange,
  isPostToMyFleetCenter, onIsPostToMyFleetCenterChange, onClear,
}: ThirdPartyAccountFormProps) {
  const hasClearableContent = Boolean(account || poNumber || claimNumber);
  const fieldClass = cn(
    "h-12 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-900 shadow-sm",
    "placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15",
    "dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50",
  );

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-end gap-6">
        <div className="flex w-[340px] flex-col gap-2">
          <label htmlFor="tp-finalize-account" className="text-xs font-semibold text-slate-900 dark:text-zinc-50">
            3rd Party Account<span className="text-teal-700">*</span>
          </label>
          <button
            ref={triggerRef}
            id="tp-finalize-account"
            type="button"
            onClick={() => onAccountOpenChange(!isAccountOpen)}
            className="flex h-12 w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
          >
            <span className={cn("text-sm", account ? "font-medium" : "font-normal text-slate-400 dark:text-zinc-500")}>
              {account ?? "Select account"}
            </span>
            <ChevronDown size={16} strokeWidth={1.5} className={cn("transition-transform duration-150", isAccountOpen && "rotate-180")} />
          </button>
          {isAccountOpen && createPortal(
            <>
              <div className="fixed inset-0 z-[9998]" onClick={() => onAccountOpenChange(false)} />
              <ul
                className="fixed z-[9999] overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
                style={(() => {
                  const r = triggerRef.current?.getBoundingClientRect();
                  return r ? { top: r.bottom + 4, left: r.left, width: r.width } : {};
                })()}
              >
                {THIRD_PARTY_FINALIZE_ACCOUNTS.map((option) => (
                  <li key={option}>
                    <button
                      type="button"
                      onClick={() => { onAccountSelect(option); onAccountOpenChange(false); }}
                      className={cn("flex w-full items-center px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-zinc-800", account === option ? "font-semibold text-teal-700" : "font-medium text-slate-900 dark:text-zinc-50")}
                    >
                      {option}
                    </button>
                  </li>
                ))}
              </ul>
            </>,
            document.body,
          )}
        </div>
        {hasClearableContent && (
          <button type="button" onClick={onClear} className="pb-3 text-xs font-medium text-slate-700 underline-offset-4 hover:underline focus:underline focus:outline-none dark:text-zinc-300">
            Clear 3rd Party Details
          </button>
        )}
      </div>

      <div className="flex gap-6">
        <div className="flex flex-1 flex-col gap-2">
          <label htmlFor="tp-pre-po" className="text-xs font-semibold text-slate-900 dark:text-zinc-50">
            PO # <span className="font-normal text-slate-500 dark:text-zinc-400">(optional)</span>
          </label>
          <input id="tp-pre-po" type="text" value={poNumber} onChange={(e) => onPoNumberChange(e.target.value)} placeholder="Enter PO number" className={fieldClass} />
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <label htmlFor="tp-pre-claim" className="text-xs font-semibold text-slate-900 dark:text-zinc-50">
            Claim # <span className="font-normal text-slate-500 dark:text-zinc-400">(optional)</span>
          </label>
          <input id="tp-pre-claim" type="text" value={claimNumber} onChange={(e) => onClaimNumberChange(e.target.value)} placeholder="Enter claim number" className={fieldClass} />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="tp-pre-myfleet" className="flex cursor-pointer items-center gap-2 text-sm">
          <span className={cn("relative inline-flex h-4 w-4 items-center justify-center rounded-[4px] border transition-colors", isPostToMyFleetCenter ? "border-teal-700 bg-teal-700" : "border-slate-300 bg-white")}>
            <input id="tp-pre-myfleet" type="checkbox" checked={isPostToMyFleetCenter} onChange={(e) => onIsPostToMyFleetCenterChange(e.target.checked)} className="peer sr-only" />
            {isPostToMyFleetCenter && <Check size={12} strokeWidth={3} className="text-white" />}
          </span>
          <span className="font-medium text-slate-900 dark:text-zinc-50">Post to MyFleetCenter.</span>
        </label>
        <a href="#" onClick={(e) => e.preventDefault()} className="text-sm font-medium text-teal-700 underline-offset-4 hover:underline">
          Connect to MyFleetCenter
        </a>
      </div>
    </div>
  );
}

interface PostPaymentPanelProps {
  paymentAmount: string;
  remainingBalance: number;
  paymentType: PaymentType;
  cardEntryMode: CardEntryMode;
  routeChoice: PostPaymentRouteChoice | null;
  onRouteChoose: (choice: PostPaymentRouteChoice) => void;
  thirdPartyForm: ThirdPartyFormState;
  onThirdPartyFormChange: (state: ThirdPartyFormState) => void;
  isPostThirdPartyVendorOpen: boolean;
  onPostThirdPartyVendorOpenChange: (open: boolean) => void;
  isPostThirdPartyMethodOpen: boolean;
  onPostThirdPartyMethodOpenChange: (open: boolean) => void;
  postWriteOffMethod: WriteOffReasonValue | null;
  onPostWriteOffMethodChange: (value: WriteOffReasonValue | null) => void;
  isPostWriteOffMethodOpen: boolean;
  onPostWriteOffMethodOpenChange: (open: boolean) => void;
  thirdPartyPostAmount: string;
  onThirdPartyPostAmountChange: (value: string) => void;
  thirdPartyPONumber: string;
  onThirdPartyPONumberChange: (value: string) => void;
  thirdPartyClaimNumber: string;
  onThirdPartyClaimNumberChange: (value: string) => void;
}

function PostPaymentPanel({
  paymentAmount, remainingBalance, paymentType, cardEntryMode,
  routeChoice, onRouteChoose, thirdPartyForm, onThirdPartyFormChange,
  isPostThirdPartyVendorOpen, onPostThirdPartyVendorOpenChange,
  isPostThirdPartyMethodOpen, onPostThirdPartyMethodOpenChange,
  postWriteOffMethod, onPostWriteOffMethodChange,
  isPostWriteOffMethodOpen, onPostWriteOffMethodOpenChange,
  thirdPartyPostAmount, onThirdPartyPostAmountChange,
  thirdPartyPONumber, onThirdPartyPONumberChange,
  thirdPartyClaimNumber, onThirdPartyClaimNumberChange,
}: PostPaymentPanelProps) {
  const FINALIZE_SUBTITLE_PREFIX: Partial<Record<PaymentType, string>> = {
    cash: "A cash payment of",
    "record-card": "A recorded card payment of",
    "check-bank": "A check payment of",
    "third-party": "A third-party payment of",
    "write-off": "A Write-off of",
  };
  const prefix = FINALIZE_SUBTITLE_PREFIX[paymentType] ?? "A Card Payment of";
  const subtitle = `${prefix} $${paymentAmount} was applied to this order.`;
  const showFinalizePrompt = remainingBalance === 0;
  const showRoutingSection = remainingBalance > 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-8 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-zinc-50">Payment Successfully Applied</h2>
        <p className="mt-2 text-center text-sm text-slate-500 dark:text-zinc-400">{subtitle}</p>
        <span className="mt-4 inline-flex h-7 items-center rounded-md bg-teal-100 px-2.5 text-sm font-medium text-teal-700 dark:bg-teal-900/30">
          {remainingBalance === 0 ? "Paid" : "Partial"}
        </span>
      </div>

      {showRoutingSection && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
          <div className="flex flex-col gap-4 px-5 py-4">
            <div className="flex items-start gap-3 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3">
              <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-100">
                <Check size={13} strokeWidth={2.5} className="text-teal-700" />
              </div>
              <span className="text-xs font-medium text-teal-800">
                Payment applied. Route the remaining balance below, then click <strong>Done</strong>.
              </span>
            </div>

            <div className="flex w-[350px] flex-col gap-2">
              <label htmlFor="pp-post-amount" className="text-xs font-semibold text-slate-900 dark:text-zinc-50">
                Payment Amount<span className="text-teal-700">*</span>
              </label>
              <div className="flex h-[60px] items-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 shadow-sm transition focus-within:border-teal-700 focus-within:ring-2 focus-within:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-900">
                <span className="text-[36px] font-semibold tracking-tight text-slate-900 dark:text-zinc-50">$</span>
                <input
                  id="pp-post-amount"
                  type="text"
                  inputMode="decimal"
                  value={thirdPartyPostAmount}
                  onChange={(e) => onThirdPartyPostAmountChange(e.target.value)}
                  onFocus={(e) => e.target.select()}
                  placeholder="0.00"
                  className="flex-1 bg-transparent text-[36px] font-semibold tracking-tight tabular-nums text-slate-900 placeholder:font-medium placeholder:text-slate-400 focus:outline-none dark:text-zinc-50"
                />
              </div>
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-900 dark:text-zinc-50">Route payment via</span>
            </div>
            <div className="flex gap-2">
              {(["third-party", "write-off"] as const).map((choice) => (
                <button
                  key={choice}
                  type="button"
                  aria-pressed={routeChoice === choice}
                  onClick={() => onRouteChoose(choice)}
                  className={cn(
                    "h-9 flex-1 rounded-lg border text-xs transition",
                    routeChoice === choice
                      ? "border-teal-500 bg-white font-semibold text-teal-700 shadow-[-1px_-1px_4px_rgba(255,255,255,0.7),2px_2px_6px_rgba(0,0,0,0.08)]"
                      : "border-slate-200 bg-slate-100 font-medium text-slate-600 hover:bg-slate-200 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
                  )}
                >
                  {choice === "third-party" ? "3rd Party Payment" : "Write Off"}
                </button>
              ))}
            </div>

            {routeChoice === "third-party" && (
              <div className="flex gap-3">
                <div className="flex flex-1 flex-col gap-1.5">
                  <label htmlFor="pp-po" className="text-xs font-semibold text-slate-900 dark:text-zinc-50">
                    PO # <span className="font-normal text-slate-500 dark:text-zinc-400">(optional)</span>
                  </label>
                  <input id="pp-po" type="text" value={thirdPartyPONumber} onChange={(e) => onThirdPartyPONumberChange(e.target.value)} placeholder="Enter PO number" className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50" />
                </div>
                <div className="flex flex-1 flex-col gap-1.5">
                  <label htmlFor="pp-claim" className="text-xs font-semibold text-slate-900 dark:text-zinc-50">
                    Claim # <span className="font-normal text-slate-500 dark:text-zinc-400">(optional)</span>
                  </label>
                  <input id="pp-claim" type="text" value={thirdPartyClaimNumber} onChange={(e) => onThirdPartyClaimNumberChange(e.target.value)} placeholder="Enter claim number" className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50" />
                </div>
              </div>
            )}

            {routeChoice === "write-off" && (
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-900 dark:text-zinc-50">Write-off Reason</label>
                <WriteOffReasonSelect
                  value={postWriteOffMethod}
                  onChange={(v) => onPostWriteOffMethodChange(v)}
                  open={isPostWriteOffMethodOpen}
                  onOpenChange={onPostWriteOffMethodOpenChange}
                  placeholder="Select reason"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {showFinalizePrompt && (
        <div className="flex items-start gap-3 rounded-2xl border border-teal-200 bg-teal-50 px-5 py-4 shadow-sm">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-100">
            <Check size={16} strokeWidth={2.5} className="text-teal-700" />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-semibold text-teal-900">Order fully paid — ready to finalize</span>
            <p className="text-xs text-teal-800/80">
              The balance on this Repair Order has been cleared. Click <strong>Finalize this RO</strong> to lock the order and prevent further edits.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
