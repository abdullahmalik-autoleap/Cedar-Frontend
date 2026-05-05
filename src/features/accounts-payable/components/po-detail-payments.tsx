"use client";

import { useLocale, useTranslations } from "next-intl";

import { ScrollableTable } from "@/shared/components/ui/scrollable-table";

import type { PurchaseOrderPayment } from "@/features/accounts-payable/types";

import { formatApCurrency } from "@/features/accounts-payable/lib/formatters";

interface PoDetailPaymentsProps {
  payments: PurchaseOrderPayment[];
  loading: boolean;
}

export const PoDetailPayments = ({ payments, loading }: PoDetailPaymentsProps) => {
  const t = useTranslations("accountsPayable");
  const locale = useLocale();

  if (loading) {
    return <p className="text-sm text-gray-500 dark:text-gray-400">{t("detailPaymentsLoading")}</p>;
  }

  if (payments.length === 0) {
    return (
      <p className="text-sm text-gray-500 dark:text-gray-400">{t("detailNoPayments")}</p>
    );
  }

  return (
    <ScrollableTable loading={loading}>
      <table className="min-w-full border-collapse text-sm">
        <thead className="sticky top-0 z-10">
          <tr className="bg-slate-50 dark:bg-gray-800/80">
            <th
              scope="col"
              className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400"
            >
              {t("detailColPaymentCode")}
            </th>
            <th
              scope="col"
              className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400"
            >
              {t("detailColPaymentMethod")}
            </th>
            <th
              scope="col"
              className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400"
            >
              {t("detailColPaymentType")}
            </th>
            <th
              scope="col"
              className="border-b border-gray-200 px-2 py-2 text-right text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400"
            >
              {t("detailColAmount")}
            </th>
            <th
              scope="col"
              className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400"
              >
              {t("detailColPaymentDate")}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
          {payments.map((row) => (
            <tr key={row._id} className="hover:bg-slate-50 dark:hover:bg-gray-800/40">
              <td className="px-2 py-2 font-mono text-xs text-gray-800 dark:text-gray-200">
                {row.code?.trim() || "—"}
              </td>
              <td className="px-2 py-2 text-gray-800 dark:text-gray-200">
                {row.paymentMethod?.name?.trim() || "—"}
              </td>
              <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                {row.paymentType?.trim() || "—"}
              </td>
              <td className="px-2 py-2 text-right font-mono text-xs text-gray-800 dark:text-gray-200">
                {formatApCurrency(row.amount, locale)}
              </td>
              <td className="px-2 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">
                {row.paymentDate?.trim() || "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollableTable>
  );
};
