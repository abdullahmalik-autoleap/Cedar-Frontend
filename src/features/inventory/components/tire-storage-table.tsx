"use client";

import { format, parseISO } from "date-fns";
import { useLocale, useTranslations } from "next-intl";

import { ScrollableTable } from "@/shared/components/ui/scrollable-table";
import { SortableTh } from "@/shared/components/ui/sortable-th";

import { TIRE_STORAGE_STATUS_VARIANT } from "@/features/inventory/lib/inventory-constants";
import type { TireStorageRecord } from "@/features/inventory/types";

interface TireStorageTableProps {
  records: TireStorageRecord[];
  sortField: string;
  sortOrder: 1 | -1;
  onSort: (field: string) => void;
  loading: boolean;
  onPrintSticker?: (record: TireStorageRecord) => void;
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

const STATUS_KEY_MAP: Record<string, string> = {
  store: "tireStatusStored",
  scheduledforreturn: "tireStatusScheduled",
  returned: "tireStatusReturned",
};

function TireStorageStatusBadge({ status }: { status: string }) {
  const t = useTranslations("inventory");
  const normalized = status.toLowerCase();
  const variantKey = normalized as keyof typeof TIRE_STORAGE_STATUS_VARIANT;
  const variant =
    TIRE_STORAGE_STATUS_VARIANT[variantKey] ??
    TIRE_STORAGE_STATUS_VARIANT.store;
  const labelKey = STATUS_KEY_MAP[normalized];
  const label = labelKey ? t(labelKey) : status;

  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${variant}`}
    >
      {label}
    </span>
  );
}

export const TireStorageTable = ({
  records,
  sortField,
  sortOrder,
  onSort,
  loading,
  onPrintSticker,
}: TireStorageTableProps) => {
  const t = useTranslations("inventory");
  const locale = useLocale();
  const sortAsc = t("sortAsc");
  const sortDesc = t("sortDesc");

  return (
    <ScrollableTable loading={loading}>
      <table className="min-w-full border-collapse text-sm">
        <thead className="sticky top-0 z-10">
          <tr className="bg-slate-50 dark:bg-gray-800/80">
            <SortableTh label={t("colTire")} field="title" currentField={sortField} currentOrder={sortOrder} onSort={onSort} sortAscLabel={sortAsc} sortDescLabel={sortDesc} />
            <th scope="col" className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400">{t("colCustomer")}</th>
            <th scope="col" className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400">{t("colVehicle")}</th>
            <SortableTh label={t("colStatus")} field="storageStatus" currentField={sortField} currentOrder={sortOrder} onSort={onSort} sortAscLabel={sortAsc} sortDescLabel={sortDesc} />
            <SortableTh label={t("colStorageDate")} field="dateOfStorage" currentField={sortField} currentOrder={sortOrder} onSort={onSort} sortAscLabel={sortAsc} sortDescLabel={sortDesc} />
            <th scope="col" className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400">{t("colSize")}</th>
            <th scope="col" className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400">{t("colBrandModel")}</th>
            <th scope="col" className="border-b border-gray-200 px-2 py-2 text-right text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400">{t("colQty")}</th>
            <th scope="col" className="border-b border-gray-200 px-2 py-2 text-right text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400">{t("colActions")}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
          {records.map((row) => (
            <tr key={row._id} className="hover:bg-slate-50 dark:hover:bg-gray-800/40">
              <td className="px-2 py-2 font-medium text-gray-900 dark:text-gray-100">
                <span className="block max-w-[240px] truncate">{row.title || "—"}</span>
              </td>
              <td className="px-2 py-2 text-xs text-gray-700 dark:text-gray-300">{row.customer?.displayName || "—"}</td>
              <td className="px-2 py-2 text-xs text-gray-700 dark:text-gray-300">{row.vehicle?.name || "—"}</td>
              <td className="px-2 py-2"><TireStorageStatusBadge status={row.tireStorageStatus} /></td>
              <td className="px-2 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">{formatDate(row.dateOfStorage, locale)}</td>
              <td className="px-2 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">{row.size || "—"}</td>
              <td className="max-w-[160px] truncate px-2 py-2 text-xs text-gray-700 dark:text-gray-300">{[row.brand, row.model].filter(Boolean).join(" / ") || "—"}</td>
              <td className="px-2 py-2 text-right font-mono text-xs text-gray-800 dark:text-gray-200">{row.count}</td>
              <td className="px-2 py-2 text-right">
                <button
                  type="button"
                  onClick={() => onPrintSticker?.(row)}
                  className="rounded-lg border border-gray-200 px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                >
                  {t("printTireSticker")}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollableTable>
  );
};
