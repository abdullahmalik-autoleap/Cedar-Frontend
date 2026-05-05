"use client";

import { format, parseISO } from "date-fns";
import { useLocale, useTranslations } from "next-intl";

import { ScrollableTable } from "@/shared/components/ui/scrollable-table";

import type { CatalogSupplierRow } from "@/features/accounts-payable/types";

import { formatApCurrency } from "@/features/accounts-payable/lib/formatters";

import { ApSortableTh } from "./ap-sortable-th";

interface SuppliersTableProps {
  records: CatalogSupplierRow[];
  sortField: string;
  sortOrder: 1 | -1;
  onSort: (field: string) => void;
  loading: boolean;
}

function formatLastOrder(iso: string | null | undefined, locale: string): string {
  if (!iso) return "—";
  try {
    return format(parseISO(iso), locale.startsWith("fr") ? "d MMM yyyy" : "MMM d, yyyy");
  } catch {
    return "—";
  }
}

export const SuppliersTable = ({
  records,
  sortField,
  sortOrder,
  onSort,
  loading,
}: SuppliersTableProps) => {
  const t = useTranslations("accountsPayable");
  const locale = useLocale();
  const sortAsc = t("sortAsc");
  const sortDesc = t("sortDesc");

  return (
    <ScrollableTable loading={loading}>
      <table className="min-w-full border-collapse text-sm">
        <thead className="sticky top-0 z-10">
          <tr className="bg-slate-50 dark:bg-gray-800/80">
            <ApSortableTh
              label={t("colSupplierName")}
              field="name"
              currentField={sortField}
              currentOrder={sortOrder}
              onSort={onSort}
              sortAscLabel={sortAsc}
              sortDescLabel={sortDesc}
            />
            <th
              scope="col"
              className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400"
            >
              {t("colSupplierType")}
            </th>
            <th
              scope="col"
              className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400"
            >
              {t("colSource")}
            </th>
            <th
              scope="col"
              className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400"
            >
              {t("colLastOrder")}
            </th>
            <th
              scope="col"
              className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400"
            >
              {t("colAmountPayable")}
            </th>
            <th
              scope="col"
              className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400"
            >
              {t("colAmountOverdue")}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
          {records.map((row) => (
            <tr key={row._id} className="hover:bg-slate-50 dark:hover:bg-gray-800/40">
              <td className="px-2 py-2 font-medium text-gray-900 dark:text-gray-100">
                {(row.supplierName ?? row.name)?.trim() || "—"}
              </td>
              <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                {row.type?.trim() || "—"}
              </td>
              <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                {row.source?.trim() || "—"}
              </td>
              <td className="px-2 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">
                {formatLastOrder(row.lastOrderAt, locale)}
              </td>
              <td className="px-2 py-2 font-mono text-xs text-gray-800 dark:text-gray-200">
                {formatApCurrency(row.amountPayable, locale)}
              </td>
              <td className="px-2 py-2 font-mono text-xs text-gray-800 dark:text-gray-200">
                {formatApCurrency(row.amountOverDue, locale)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollableTable>
  );
};
