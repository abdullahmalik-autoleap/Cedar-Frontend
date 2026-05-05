"use client";

import { useLocale, useTranslations } from "next-intl";

import { ScrollableTable } from "@/shared/components/ui/scrollable-table";
import { getLocalizedText } from "@/shared/lib/get-localized-text";

import type { PurchaseOrderItem } from "@/features/accounts-payable/types";

import { formatApCurrency } from "@/features/accounts-payable/lib/formatters";

interface PoDetailItemsTableProps {
  items: PurchaseOrderItem[];
}

export const PoDetailItemsTable = ({ items }: PoDetailItemsTableProps) => {
  const t = useTranslations("accountsPayable");
  const locale = useLocale();

  if (items.length === 0) {
    return (
      <p className="text-sm text-gray-500 dark:text-gray-400">{t("detailNoLineItems")}</p>
    );
  }

  return (
    <ScrollableTable>
      <table className="min-w-full border-collapse text-sm">
        <thead className="sticky top-0 z-10">
          <tr className="bg-slate-50 dark:bg-gray-800/80">
            <th
              scope="col"
              className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400"
            >
              {t("detailColCode")}
            </th>
            <th
              scope="col"
              className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400"
            >
              {t("detailColDescription")}
            </th>
            <th
              scope="col"
              className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400"
            >
              {t("detailColType")}
            </th>
            <th
              scope="col"
              className="border-b border-gray-200 px-2 py-2 text-right text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400"
            >
              {t("detailColQty")}
            </th>
            <th
              scope="col"
              className="border-b border-gray-200 px-2 py-2 text-right text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400"
            >
              {t("detailColCost")}
            </th>
            <th
              scope="col"
              className="border-b border-gray-200 px-2 py-2 text-right text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400"
            >
              {t("detailColSubtotal")}
            </th>
            <th
              scope="col"
              className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400"
            >
              {t("detailColLocation")}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
          {items.map((row, idx) => {
            const key = row._id ?? `${row.itemId ?? "line"}-${idx}`;
            const title =
              getLocalizedText(row.title ?? null, row.titleFR ?? null, locale) ||
              row.description?.trim() ||
              "—";
            return (
              <tr key={key} className="hover:bg-slate-50 dark:hover:bg-gray-800/40">
                <td className="px-2 py-2 font-mono text-xs text-gray-800 dark:text-gray-200">
                  {row.code?.trim() || "—"}
                </td>
                <td className="max-w-[280px] px-2 py-2 text-gray-800 dark:text-gray-200">
                  {title}
                </td>
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                  {row.type?.trim() || "—"}
                </td>
                <td className="px-2 py-2 text-right font-mono text-xs text-gray-800 dark:text-gray-200">
                  {row.quantity ?? "—"}
                </td>
                <td className="px-2 py-2 text-right font-mono text-xs text-gray-800 dark:text-gray-200">
                  {formatApCurrency(
                    typeof row.cost === "number" ? row.cost : undefined,
                    locale
                  )}
                </td>
                <td className="px-2 py-2 text-right font-mono text-xs text-gray-800 dark:text-gray-200">
                  {formatApCurrency(
                    typeof row.subTotal === "number" ? row.subTotal : undefined,
                    locale
                  )}
                </td>
                <td className="px-2 py-2 text-xs text-gray-700 dark:text-gray-300">
                  {row.location?.name?.trim() || "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </ScrollableTable>
  );
};
