"use client";

import { X } from "lucide-react";

import { AppButton } from "@/shared/components/ui/app-button";

interface PaymentInProgressModalProps {
  paymentAmount: string;
  paymentStatus: string;
  onClose: () => void;
  onCancelPayment: () => void;
}

export function PaymentInProgressModal({
  paymentAmount,
  paymentStatus,
  onClose,
  onCancelPayment,
}: PaymentInProgressModalProps) {
  return (
    <div className="w-[560px] overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/5 dark:bg-zinc-900">
      <div className="relative flex items-center gap-3 px-6 pb-4 pt-6">
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
          Payment In Progress
        </h2>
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
        <div className="flex justify-center">
          <CardIllustration />
        </div>

        <div
          role="group"
          aria-label="Payment summary"
          className="flex flex-col gap-3 rounded-xl bg-slate-50 px-6 py-4 dark:bg-zinc-800"
        >
          <div className="flex justify-between text-sm">
            <span className="text-slate-500 dark:text-zinc-400">Payment Amount</span>
            <span className="font-semibold text-teal-700">${paymentAmount}</span>
          </div>
          <hr className="border-slate-200 dark:border-zinc-700" />
          <div className="flex justify-between text-sm">
            <span className="text-slate-500 dark:text-zinc-400">Payment Status</span>
            <span className="font-semibold text-teal-700">{paymentStatus}</span>
          </div>
        </div>

        <p className="text-base leading-6 text-slate-900 dark:text-zinc-50">
          A payment is in-progress against this RO. Please wait or Cancel the payment to Try again.
        </p>
      </div>

      <footer className="flex h-14 items-center justify-end gap-4 border-t border-slate-200/70 bg-white px-6 dark:border-zinc-700 dark:bg-zinc-900">
        <AppButton
          text="Cancel payment"
          onPress={onCancelPayment}
          buttonStyle="destructive"
          buttonType="filled"
        />
      </footer>
    </div>
  );
}

function CardIllustration() {
  return (
    <div
      className="relative shrink-0 select-none overflow-hidden rounded-[10px]"
      style={{ width: 160, height: 100 }}
      role="img"
      aria-label="Scanning card"
    >
      <svg
        width="160"
        height="100"
        viewBox="0 0 160 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="block"
      >
        <defs>
          <linearGradient id="cardBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#2DD4BF" />
            <stop offset="0.55" stopColor="#14B8A6" />
            <stop offset="1" stopColor="#0E7169" />
          </linearGradient>
          <radialGradient id="cardSheen" cx="0.18" cy="0.12" r="0.85">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.45" />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="chipGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FDE68A" />
            <stop offset="0.55" stopColor="#D97706" />
            <stop offset="1" stopColor="#92400E" />
          </linearGradient>
        </defs>
        <rect width="160" height="100" rx="10" fill="url(#cardBg)" />
        <rect width="160" height="100" rx="10" fill="url(#cardSheen)" />
        <g>
          <rect x="16" y="26" width="22" height="16" rx="2.5" fill="url(#chipGrad)" />
          <g stroke="#92400E" strokeWidth="0.4" opacity="0.4" strokeLinecap="round">
            <line x1="16" y1="31" x2="38" y2="31" />
            <line x1="16" y1="37" x2="38" y2="37" />
            <line x1="22" y1="26" x2="22" y2="42" />
            <line x1="27" y1="26" x2="27" y2="42" />
            <line x1="32" y1="26" x2="32" y2="42" />
          </g>
        </g>
        <g fill="none" stroke="#FFFFFF" strokeLinecap="round" strokeWidth="1.2" opacity="0.9">
          <path d="M46 30 a5 5 0 0 1 0 8" />
          <path d="M50 26 a9 9 0 0 1 0 16" />
        </g>
        <g fill="#FFFFFF" opacity="0.95">
          <circle cx="18" cy="58" r="1.5" /><circle cx="22.5" cy="58" r="1.5" />
          <circle cx="27" cy="58" r="1.5" /><circle cx="31.5" cy="58" r="1.5" />
          <circle cx="42" cy="58" r="1.5" /><circle cx="46.5" cy="58" r="1.5" />
          <circle cx="51" cy="58" r="1.5" /><circle cx="55.5" cy="58" r="1.5" />
          <circle cx="66" cy="58" r="1.5" /><circle cx="70.5" cy="58" r="1.5" />
          <circle cx="75" cy="58" r="1.5" /><circle cx="79.5" cy="58" r="1.5" />
        </g>
        <text x="90" y="61" fontSize="8" fontFamily="Menlo, ui-monospace, monospace" fontWeight="600" fill="#FFFFFF" letterSpacing="0.6">4821</text>
        <text x="16" y="76" fontSize="4" fill="#FFFFFF" opacity="0.7" letterSpacing="0.5">VALID THRU</text>
        <text x="16" y="84" fontSize="6.5" fontFamily="Menlo, ui-monospace, monospace" fontWeight="600" fill="#FFFFFF">09/28</text>
        <text x="16" y="94" fontSize="6" fill="#FFFFFF" fontWeight="600" letterSpacing="0.6">CARDHOLDER</text>
        <g transform="translate(128, 78)">
          <circle cx="6" cy="6" r="6" fill="#F59E0B" opacity="0.95" />
          <circle cx="14" cy="6" r="6" fill="#DC2626" opacity="0.9" />
        </g>
      </svg>
    </div>
  );
}
