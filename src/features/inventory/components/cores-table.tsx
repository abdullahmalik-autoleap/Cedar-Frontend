"use client";

import { format, parseISO } from "date-fns";
import { useLocale, useTranslations } from "next-intl";

import { formatCurrency } from "@/shared/lib/format-currency";
import { ScrollableTable } from "@/shared/components/ui/scrollable-table";
import { SortableTh } from "@/shared/components/ui/sortable-th";

import type { InventoryCoreRecord } from "@/features/inventory/types";

interface CoresTableProps {
  records: InventoryCoreRecord[];
  sortField: string;
  sortOrder: 1 | -1;
  onSort: (field: string) => void;
  loading: boolean;
}

function formatDate(iso: string | null | undefined, locale: string): string {
  if (!iso) return "—";
  try {
    return format(
      parseISO(iso),
      locale.startsWith("fr") ? "d MMM yyyy" : "MMM d, yyyy"
    );
  } catch {
    return "—";
  }
}

export const CoresTable = ({
  records,
  sortField,
  sortOrder,
  onSort,
  loading,
}: CoresTableProps) => {
  const t = useTranslations("inventory");
  const locale = useLocale();
  const sortAsc = t("sortAsc");
  const sortDesc = t("sortDesc");

  return (
    <ScrollableTable loading={loading}>
      <table className="min-w-full border-collapse text-sm">
        <thead className="sticky top-0 z-10">
          <tr className="bg-slate-50 dark:bg-gray-800/80">
            <SortableTh label={t("colItemName")} field="title" currentField={sortField} currentOrder={sortOrder} onSort={onSort} sortAscLabel={sortAsc} sortDescLabel={sortDesc} />
            <th scope="col" className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400">{t("colPartNumber")}</th>
            <th scope="col" className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400">{t("colSupplier")}</th>
            <th scope="col" className="border-b border-gray-200 px-2 py-2 text-right text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400">{t("colCoreCost")}</th>
            <th scope="col" className="border-b border-gray-200 px-2 py-2 text-right text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400">{t("colTotalCoreCost")}</th>
            <th scope="col" className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400">{t("colRetrievalStatus")}</th>
            <th scope="col" className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400">{t("colReturnStatus")}</th>
            <th scope="col" className="border-b border-gray-200 px-2 py-2 text-right text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400">{t("colQty")}</th>
            <th scope="col" className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400">{t("colPoNumber")}</th>
            <SortableTh label={t("colMarkedCoreOn")} field="markedCoreOn" currentField={sortField} currentOrder={sortOrder} onSort={onSort} sortAscLabel={sortAsc} sortDescLabel={sortDesc} />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
          {records.map((row) => (
            <tr key={row._id} className="hover:bg-slate-50 dark:hover:bg-gray-800/40">
              <td className="px-2 py-2 font-medium text-gray-900 dark:text-gray-100">
                <span className="block max-w-[200px] truncate">{row.title || "—"}</span>
              </td>
              <td className="px-2 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">{row.code || "—"}</td>
              <td className="px-2 py-2 text-xs text-gray-700 dark:text-gray-300">{row.supplier?.name || "—"}</td>
              <td className="px-2 py-2 text-right font-mono text-xs text-gray-800 dark:text-gray-200">{formatCurrency(row.coreCost, locale)}</td>
              <td className="px-2 py-2 text-right font-mono text-xs text-gray-800 dark:text-gray-200">{formatCurrency(row.totalCoreCost, locale)}</td>
              <td className="px-2 py-2 text-xs capitalize text-gray-700 dark:text-gray-300">{row.coreRetrievalStatus || "—"}</td>
              <td className="px-2 py-2 text-xs capitalize text-gray-700 dark:text-gray-300">{row.coreReturnStatus || "—"}</td>
              <td className="px-2 py-2 text-right font-mono text-xs text-gray-800 dark:text-gray-200">{row.count}</td>
              <td className="px-2 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">{row.poNumber || "—"}</td>
              <td className="px-2 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">{formatDate(row.markedCoreOn, locale)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollableTable>
  );
};
