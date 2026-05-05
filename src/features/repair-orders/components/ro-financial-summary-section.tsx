"use client";

import { useLocale } from "next-intl";

import type {
  CreditMemoRecord,
  RepairOrderFinancialSnapshot,
  RepairOrderPaymentRecord,
} from "../lib/mock-types";
import { formatCurrency } from "@/shared/lib/format-currency";

interface RoFinancialSummarySectionLabels {
  title: string;
  subtitle: string;
  parts: string;
  labor: string;
  tires: string;
  other: string;
  sublet: string;
  discount: string;
  fees: string;
  tax: string;
  total: string;
  paid: string;
  balance: string;
  payments: string;
  creditMemos: string;
}

interface RoFinancialSummarySectionProps {
  estimate: RepairOrderFinancialSnapshot | null;
  payments: RepairOrderPaymentRecord[];
  creditMemos: CreditMemoRecord[];
  labels: RoFinancialSummarySectionLabels;
}

function toNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

export const RoFinancialSummarySection = ({
  estimate,
  payments,
  creditMemos,
  labels,
}: RoFinancialSummarySectionProps) => {
  const locale = useLocale();
  const totals = estimate?.total;
  const taxRates = estimate?.taxValues?.taxRates ?? [];
  const paymentTotal = payments.reduce((sum, payment) => sum + toNumber(payment.amount), 0);
  const creditMemoTotal = creditMemos.reduce((sum, memo) => sum + toNumber(memo.amount), 0);

  const rows = [
    { label: labels.parts, value: toNumber(totals?.parts) },
    { label: labels.labor, value: toNumber(totals?.labor) },
    { label: labels.tires, value: toNumber(totals?.tire) },
    { label: labels.other, value: toNumber(totals?.other) },
    { label: labels.sublet, value: toNumber(totals?.sublet) },
    { label: labels.discount, value: toNumber(totals?.discountedAmount) * -1 },
    { label: labels.fees, value: toNumber(totals?.totalFee) + toNumber(totals?.shopFee) },
  ];

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">{labels.title}</h2>
      <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">{labels.subtitle}</p>

      <dl className="mt-4 space-y-2">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between text-sm">
            <dt className="text-slate-600 dark:text-zinc-300">{row.label}</dt>
            <dd className="font-mono tabular-nums text-slate-900 dark:text-zinc-100">
              {formatCurrency(row.value, locale)}
            </dd>
          </div>
        ))}
      </dl>

      {taxRates.length > 0 ? (
        <div className="mt-4 rounded-md bg-slate-50 p-3 dark:bg-zinc-800/60">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">
            {labels.tax}
          </p>
          <div className="mt-2 space-y-1">
            {taxRates.map((rate) => (
              <div key={rate._id ?? rate.taxId ?? rate.name} className="flex items-center justify-between text-sm">
                <span className="text-slate-600 dark:text-zinc-300">
                  {rate.name ?? labels.tax} ({toNumber(rate.salesTaxRate)}%)
                </span>
                <span className="font-mono tabular-nums text-slate-900 dark:text-zinc-100">
                  {formatCurrency(toNumber(rate.taxAmount), locale)}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="mt-4 space-y-2 border-t border-slate-200 pt-3 dark:border-zinc-700">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-slate-900 dark:text-zinc-100">{labels.total}</span>
          <span className="font-mono tabular-nums text-base font-semibold text-slate-900 dark:text-zinc-100">
            {formatCurrency(toNumber(totals?.grand), locale)}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600 dark:text-zinc-300">{labels.paid}</span>
          <span className="font-mono tabular-nums text-slate-900 dark:text-zinc-100">
            {formatCurrency(toNumber(totals?.paid) || paymentTotal, locale)}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600 dark:text-zinc-300">{labels.balance}</span>
          <span className="font-mono tabular-nums text-slate-900 dark:text-zinc-100">
            {formatCurrency(toNumber(totals?.unpaid), locale)}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600 dark:text-zinc-300">{labels.payments}</span>
          <span className="font-mono tabular-nums text-slate-900 dark:text-zinc-100">
            {formatCurrency(paymentTotal, locale)}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600 dark:text-zinc-300">{labels.creditMemos}</span>
          <span className="font-mono tabular-nums text-slate-900 dark:text-zinc-100">
            {formatCurrency(creditMemoTotal, locale)}
          </span>
        </div>
      </div>
    </section>
  );
};
