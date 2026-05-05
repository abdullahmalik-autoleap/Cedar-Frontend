"use client";

import Link from "next/link";
import { format, parseISO } from "date-fns";
import { AlertTriangle, CheckCircle2, CircleAlert } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { ScrollableTable } from "@/shared/components/ui/scrollable-table";

import { coercePoAmount, formatApCurrency, poCellText } from "@/features/accounts-payable/lib/formatters";
import type { TaggedPurchaseOrderRow } from "@/features/accounts-payable/lib/merge-purchase-order-lists";

import { ApSortableTh } from "./ap-sortable-th";
import { PoStatusBadge } from "./po-status-badge";

interface PurchaseOrdersTableProps {
  records: TaggedPurchaseOrderRow[];
  sortField: string;
  sortOrder: 1 | -1;
  onSort: (field: string) => void;
  loading: boolean;
  showSourceColumn: boolean;
}

const ICON_COL_TH =
  "w-11 min-w-11 max-w-11 border-b border-gray-200 px-1 py-2 text-center text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400";
const ICON_COL_TD = "w-11 min-w-11 max-w-11 px-1 py-2 text-center align-middle";

const SKELETON_ROWS = 8;
// Widths roughly matching the column content for a realistic skeleton.
// Order: location flag, qbo flag, po#, [source], supplier, bill#, status,
// order date, due date, delivery date, total, paid, unpaid, payment status, payable summary.
const SKELETON_WIDTHS_BASE = [
  "w-4", // location flag
  "w-4", // qbo flag
  "w-16", // po number
  "w-28", // supplier
  "w-16", // bill #
  "w-20", // status
  "w-16", // order date
  "w-16", // due date
  "w-16", // delivery date
  "w-16", // total
  "w-14", // paid
  "w-14", // unpaid
  "w-14", // payment status
  "w-32", // payable summary
];
const SKELETON_WIDTHS_WITH_SOURCE = [
  ...SKELETON_WIDTHS_BASE.slice(0, 3),
  "w-20", // source
  ...SKELETON_WIDTHS_BASE.slice(3),
];

function formatPoDate(iso: string | null | undefined, locale: string): string {
  if (!iso) return "—";
  try {
    return format(parseISO(iso), locale.startsWith("fr") ? "d MMM yyyy" : "MMM d, yyyy");
  } catch {
    return "—";
  }
}

function PaymentStatusPill({ status }: { status: unknown }) {
  const v = poCellText(status);
  if (!v) return <span className="text-gray-400">—</span>;
  return (
    <span className="text-xs font-medium text-gray-800 dark:text-gray-200">{v}</span>
  );
}

function formatOrderSourceLabel(
  row: TaggedPurchaseOrderRow,
  t: (key: string) => string
): string {
  if (row._orderSource === "manual") return t("orderSourceManual");
  const src = poCellText((row as { source?: unknown }).source);
  return src && src.length > 0 ? src : t("orderSourceOnline");
}

function purchaseOrderDetailHref(row: TaggedPurchaseOrderRow): string {
  const base = `/accounts-payable/purchase-orders/${row._id}`;
  const estimateId = row.partsTechEstimateId?.trim();
  if (estimateId != null && estimateId.length > 0) {
    return `${base}?estimateId=${encodeURIComponent(estimateId)}`;
  }
  return base;
}

function formatPayableSummary(row: TaggedPurchaseOrderRow): string {
  const term = row.accPayableTerm?.name?.trim();
  const status = poCellText(row.status) || poCellText(row.payableStatus);
  if (term != null && term.length > 0 && status.length > 0) {
    return `${term} — ${status}`;
  }
  if (term != null && term.length > 0) return term;
  return status.length > 0 ? status : "—";
}

function LocationFlagCell({
  hasIssue,
  label,
}: {
  hasIssue: boolean;
  label: string;
}) {
  if (!hasIssue) {
    return <span className="text-xs text-gray-400 dark:text-gray-500">—</span>;
  }
  return (
    <span className="inline-flex justify-center text-amber-600 dark:text-amber-400" title={label}>
      <AlertTriangle className="size-4 shrink-0" aria-hidden />
      <span className="sr-only">{label}</span>
    </span>
  );
}

function QuickBooksSyncCell({
  row,
  syncLabel,
  notSyncedLabel,
}: {
  row: TaggedPurchaseOrderRow;
  syncLabel: string;
  notSyncedLabel: string;
}) {
  const q = poCellText(row.quickBooks);
  if (q.length > 0) {
    const detail =
      q === "true" || q === "yes" || q.toLowerCase() === "synced" ? "" : `: ${q}`;
    return (
      <span
        className="inline-flex justify-center text-emerald-600 dark:text-emerald-400"
        title={`${syncLabel}${detail}`}
      >
        <CheckCircle2 className="size-4 shrink-0" aria-hidden />
        <span className="sr-only">{syncLabel}</span>
      </span>
    );
  }
  if (row._orderSource === "manual") {
    return (
      <span
        className="inline-flex justify-center text-amber-600 dark:text-amber-400"
        title={notSyncedLabel}
      >
        <CircleAlert className="size-4 shrink-0" aria-hidden />
        <span className="sr-only">{notSyncedLabel}</span>
      </span>
    );
  }
  return <span className="text-xs text-gray-400 dark:text-gray-500">—</span>;
}

export const PurchaseOrdersTable = ({
  records,
  sortField,
  sortOrder,
  onSort,
  loading,
  showSourceColumn,
}: PurchaseOrdersTableProps) => {
  const t = useTranslations("accountsPayable");
  const locale = useLocale();
  const sortAsc = t("sortAsc");
  const sortDesc = t("sortDesc");

  return (
    <ScrollableTable loading={loading}>
      <table className="min-w-full border-collapse text-sm">
        <thead className="sticky top-0 z-10">
          <tr className="bg-slate-50 dark:bg-gray-800/80">
            <th scope="col" className={ICON_COL_TH} title={t("poMissingLocationTooltip")}>
              {t("colPoLocationFlag")}
            </th>
            <th scope="col" className={ICON_COL_TH} title={t("colPoQboHeadingTitle")}>
              {t("colPoQbo")}
            </th>
            <ApSortableTh
              label={t("colPoNumber")}
              field="code"
              currentField={sortField}
              currentOrder={sortOrder}
              onSort={onSort}
              sortAscLabel={sortAsc}
              sortDescLabel={sortDesc}
            />
            {showSourceColumn ? (
              <th
                scope="col"
                className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400"
              >
                {t("colOrderSource")}
              </th>
            ) : null}
            <ApSortableTh
              label={t("colSupplier")}
              field="supplier"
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
              {t("colBillNumber")}
            </th>
            <th
              scope="col"
              className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400"
            >
              {t("colPoStatus")}
            </th>
            <ApSortableTh
              label={t("colOrderDate")}
              field="dateOrdered"
              currentField={sortField}
              currentOrder={sortOrder}
              onSort={onSort}
              sortAscLabel={sortAsc}
              sortDescLabel={sortDesc}
            />
            <ApSortableTh
              label={t("colDueDate")}
              field="dueDate"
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
              {t("colDeliveryDate")}
            </th>
            <ApSortableTh
              label={t("colTotal")}
              field="totalAmount"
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
              {t("colPaid")}
            </th>
            <th
              scope="col"
              className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400"
            >
              {t("colUnpaid")}
            </th>
            <th
              scope="col"
              className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400"
            >
              {t("colPaymentStatus")}
            </th>
            <th
              scope="col"
              className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400"
            >
              {t("colPayableSummary")}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
          {loading && records.length === 0
            ? Array.from({ length: SKELETON_ROWS }).map((_, i) => {
                const widths = showSourceColumn
                  ? SKELETON_WIDTHS_WITH_SOURCE
                  : SKELETON_WIDTHS_BASE;
                return (
                  <tr key={`sk-${i}`}>
                    {widths.map((w, j) => (
                      <td key={j} className="px-2 py-2.5">
                        <div
                          className={`h-4 ${w} animate-pulse rounded bg-gray-200 dark:bg-gray-700`}
                        />
                      </td>
                    ))}
                  </tr>
                );
              })
            : null}
          {records.map((row) => {
            const createdAtRaw = row.createdAt;
            const createdTooltip =
              createdAtRaw != null && String(createdAtRaw).trim() !== ""
                ? t("poCreatedTooltip", { date: formatPoDate(createdAtRaw, locale) })
                : undefined;

            return (
              <tr key={row._id} className="hover:bg-slate-50 dark:hover:bg-gray-800/40">
                <td className={ICON_COL_TD}>
                  <LocationFlagCell
                    hasIssue={row.hasMissingLocation === true}
                    label={t("poMissingLocationTooltip")}
                  />
                </td>
                <td className={ICON_COL_TD}>
                  <QuickBooksSyncCell
                    row={row}
                    syncLabel={t("qboSyncedTooltip")}
                    notSyncedLabel={t("qboNotSyncedTooltip")}
                  />
                </td>
                <td className="px-2 py-2 font-medium text-gray-900 dark:text-gray-100">
                  <Link
                    href={purchaseOrderDetailHref(row)}
                    className="brand-neutral block min-w-0 truncate text-teal-700 hover:underline dark:text-teal-400"
                    title={createdTooltip}
                  >
                    {poCellText(row.code) || "—"}
                  </Link>
                </td>
                {showSourceColumn ? (
                  <td className="max-w-[160px] px-2 py-2 text-xs text-gray-700 dark:text-gray-300">
                    <span className="line-clamp-2" title={formatOrderSourceLabel(row, t)}>
                      {formatOrderSourceLabel(row, t)}
                    </span>
                  </td>
                ) : null}
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                  <div className="flex flex-col gap-0.5">
                    <span>{poCellText(row.supplier) || "—"}</span>
                    {row._orderSource === "online" && row.roCode != null && row.roCode.length > 0 ? (
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {t("repairOrderRef", { code: row.roCode })}
                      </span>
                    ) : null}
                  </div>
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">
                  {poCellText(row.billNumber) || "—"}
                </td>
                <td className="px-2 py-2">
                  <PoStatusBadge pOStatus={row.pOStatus} />
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">
                  {formatPoDate(row.dateOrdered, locale)}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">
                  {formatPoDate(row.dueDate, locale)}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">
                  {formatPoDate(row.deliveryDate, locale)}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-800 dark:text-gray-200">
                  {formatApCurrency(coercePoAmount(row.totalAmount), locale)}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-800 dark:text-gray-200">
                  {formatApCurrency(coercePoAmount(row.totalPaid), locale)}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-800 dark:text-gray-200">
                  {formatApCurrency(coercePoAmount(row.totalUnpaid), locale)}
                </td>
                <td className="px-2 py-2">
                  <PaymentStatusPill status={row.paymentStatus} />
                </td>
                <td className="max-w-[220px] truncate px-2 py-2 text-xs text-gray-700 dark:text-gray-300">
                  {formatPayableSummary(row)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </ScrollableTable>
  );
};
