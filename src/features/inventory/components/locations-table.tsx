"use client";

import { useLocale, useTranslations } from "next-intl";

import { formatCurrency } from "@/shared/lib/format-currency";
import { ScrollableTable } from "@/shared/components/ui/scrollable-table";
import { SortableTh } from "@/shared/components/ui/sortable-th";

import type { InventoryLocationRecord } from "@/features/inventory/types";

interface LocationsTableProps {
  records: InventoryLocationRecord[];
  sortField: string;
  sortOrder: 1 | -1;
  onSort: (field: string) => void;
  loading: boolean;
}

export const LocationsTable = ({
  records,
  sortField,
  sortOrder,
  onSort,
  loading,
}: LocationsTableProps) => {
  const t = useTranslations("inventory");
  const locale = useLocale();
  const sortAsc = t("sortAsc");
  const sortDesc = t("sortDesc");

  return (
    <ScrollableTable loading={loading}>
      <table className="min-w-full border-collapse text-sm">
        <thead className="sticky top-0 z-10">
          <tr className="bg-slate-50 dark:bg-gray-800/80">
            <SortableTh label={t("colWarehouse")} field="warehouse" currentField={sortField} currentOrder={sortOrder} onSort={onSort} sortAscLabel={sortAsc} sortDescLabel={sortDesc} />
            <th scope="col" className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400">{t("colAisle")}</th>
            <th scope="col" className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400">{t("colBin")}</th>
            <th scope="col" className="border-b border-gray-200 px-2 py-2 text-right text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400">{t("colQtyOnHand")}</th>
            <th scope="col" className="border-b border-gray-200 px-2 py-2 text-right text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400">{t("colCost")}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
          {records.map((row, idx) => {
            if (row.isWarehouseHeader) {
              return (
                <tr key={`wh-${row.warehouse}-${idx}`} className="bg-slate-100/60 dark:bg-gray-800/60">
                  <td colSpan={3} className="px-2 py-2 text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-gray-100">{row.warehouse}</td>
                  <td className="px-2 py-2 text-right font-mono text-xs font-semibold text-gray-800 dark:text-gray-200">{row.qtyOnHand}</td>
                  <td className="px-2 py-2 text-right font-mono text-xs font-semibold text-gray-800 dark:text-gray-200">{formatCurrency(row.cost, locale)}</td>
                </tr>
              );
            }
            if (row.isBinHeader) {
              return (
                <tr key={`aisle-${row.warehouse}-${row.aisle}-${idx}`} className="bg-slate-50/40 dark:bg-gray-800/30">
                  <td className="px-2 py-1.5 text-xs text-gray-500 dark:text-gray-400" />
                  <td className="px-2 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-300">{row.aisle}</td>
                  <td className="px-2 py-1.5 text-xs text-gray-500 dark:text-gray-400" />
                  <td className="px-2 py-1.5 text-right font-mono text-xs text-gray-700 dark:text-gray-300">{row.qtyOnHand}</td>
                  <td className="px-2 py-1.5 text-right font-mono text-xs text-gray-700 dark:text-gray-300">{formatCurrency(row.cost, locale)}</td>
                </tr>
              );
            }
            return (
              <tr key={row._id ?? `loc-${idx}`} className="hover:bg-slate-50 dark:hover:bg-gray-800/40">
                <td className="px-2 py-2 text-xs text-gray-500 dark:text-gray-400" />
                <td className="px-2 py-2 text-xs text-gray-700 dark:text-gray-300">{row.aisle || "—"}</td>
                <td className="px-2 py-2 text-xs text-gray-700 dark:text-gray-300">{row.bin || "—"}</td>
                <td className="px-2 py-2 text-right font-mono text-xs text-gray-800 dark:text-gray-200">{row.qtyOnHand}</td>
                <td className="px-2 py-2 text-right font-mono text-xs text-gray-800 dark:text-gray-200">{formatCurrency(row.cost, locale)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </ScrollableTable>
  );
};
