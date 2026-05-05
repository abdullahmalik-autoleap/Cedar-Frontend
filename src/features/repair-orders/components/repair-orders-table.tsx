"use client";

import { format, parseISO } from "date-fns";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

import { HoverCopyValue } from "@/shared/components/ui/hover-copy-value";
import { ScrollableTable } from "@/shared/components/ui/scrollable-table";
import { SortableTh } from "@/shared/components/ui/sortable-th";
import { formatCurrency } from "@/shared/lib/format-currency";
import { formatCustomerName } from "@/shared/lib/format-name";

import type { RepairOrderRow } from "../lib/mock-types";

import { RoStatusBadge } from "./ro-status-badge";

interface RepairOrdersTableProps {
  records: RepairOrderRow[];
  sortField: string;
  sortOrder: 1 | -1;
  onSort: (field: string) => void;
  loading: boolean;
}

function formatRoDate(iso: string | null | undefined, locale: string): string {
  if (!iso) return "—";
  try {
    return format(parseISO(iso), locale.startsWith("fr") ? "d MMM yyyy" : "MMM d, yyyy");
  } catch {
    return "—";
  }
}

function paymentLabel(
  row: RepairOrderRow,
  t: (key: string) => string
): { text: string; className: string } {
  if (row.isPaidFull) {
    return { text: t("paymentPaid"), className: "text-emerald-700 dark:text-emerald-400" };
  }
  if (row.isPaidPartial) {
    return { text: t("paymentPartial"), className: "text-amber-700 dark:text-amber-400" };
  }
  if (row.finalizeType === "accountsReceivable") {
    return { text: t("paymentAR"), className: "text-sky-700 dark:text-sky-400" };
  }
  return { text: t("paymentUnpaid"), className: "text-gray-500 dark:text-gray-400" };
}

function authBadge(
  status: string | null | undefined,
  t: (key: string) => string
): { text: string; className: string } {
  if (status === "approved") {
    return {
      text: t("authApproved"),
      className: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200",
    };
  }
  if (status === "unapproved") {
    return {
      text: t("authPendingApproval"),
      className: "bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200",
    };
  }
  if (status === "partially") {
    return {
      text: t("authPartial"),
      className: "bg-sky-100 text-sky-900 dark:bg-sky-950/50 dark:text-sky-200",
    };
  }
  if (status === "multipleAuth") {
    return {
      text: t("authMultiple"),
      className: "bg-violet-100 text-violet-900 dark:bg-violet-950/50 dark:text-violet-200",
    };
  }
  return {
    text: "—",
    className: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
  };
}

const TH_STATIC =
  "border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400";

function customerLabel(row: RepairOrderRow): string {
  const fromCustomer = formatCustomerName(row.customer);
  if (fromCustomer) return fromCustomer;
  if (row.title?.trim()) return row.title.trim();
  if (row.estimateBy?.trim()) return row.estimateBy.trim();
  return "—";
}

const SKELETON_ROWS = 8;
const SKELETON_WIDTHS = [
  "w-16",  // code
  "w-28",  // customer
  "w-32",  // vehicle
  "w-20",  // workflow
  "w-16",  // authorization
  "w-14",  // priority
  "w-20",  // service writer
  "w-20",  // start date
  "w-14",  // invoice
  "w-16",  // total
  "w-16",  // remaining
  "w-14",  // payment
];

export const RepairOrdersTable = ({
  records,
  sortField,
  sortOrder,
  onSort,
  loading,
}: RepairOrdersTableProps) => {
  const t = useTranslations("repairOrders");
  const locale = useLocale();
  const sortAsc = t("sortAsc");
  const sortDesc = t("sortDesc");

  return (
    <ScrollableTable loading={loading}>
      <table className="min-w-full border-collapse text-sm">
        <thead className="sticky top-0 z-10">
          <tr className="bg-slate-50 dark:bg-gray-800/80">
            <SortableTh
              label={t("colCode")}
              field="code"
              currentField={sortField}
              currentOrder={sortOrder}
              onSort={onSort}
              sortAscLabel={sortAsc}
              sortDescLabel={sortDesc}
            />
            <SortableTh
              label={t("colCustomer")}
              field="estimateBy"
              currentField={sortField}
              currentOrder={sortOrder}
              onSort={onSort}
              sortAscLabel={sortAsc}
              sortDescLabel={sortDesc}
            />
            <th scope="col" className={TH_STATIC}>{t("colVehicle")}</th>
            <th scope="col" className={TH_STATIC}>{t("colWorkflow")}</th>
            <th scope="col" className={TH_STATIC}>{t("colAuthorization")}</th>
            <th scope="col" className={TH_STATIC}>{t("colPriority")}</th>
            <th scope="col" className={TH_STATIC}>{t("colServiceWriter")}</th>
            <SortableTh
              label={t("colStartDate")}
              field="start"
              currentField={sortField}
              currentOrder={sortOrder}
              onSort={onSort}
              sortAscLabel={sortAsc}
              sortDescLabel={sortDesc}
            />
            <th scope="col" className={TH_STATIC}>{t("colInvoice")}</th>
            <SortableTh
              label={t("colTotal")}
              field="totalAmount"
              currentField={sortField}
              currentOrder={sortOrder}
              onSort={onSort}
              sortAscLabel={sortAsc}
              sortDescLabel={sortDesc}
            />
            <SortableTh
              label={t("colRemaining")}
              field="amountRemaining"
              currentField={sortField}
              currentOrder={sortOrder}
              onSort={onSort}
              sortAscLabel={sortAsc}
              sortDescLabel={sortDesc}
            />
            <th scope="col" className={TH_STATIC}>{t("colPayment")}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
          {loading && records.length === 0 &&
            Array.from({ length: SKELETON_ROWS }).map((_, i) => (
              <tr key={`sk-${i}`}>
                {SKELETON_WIDTHS.map((w, j) => (
                  <td key={j} className="px-2 py-2.5">
                    <div className={`h-4 ${w} animate-pulse rounded bg-gray-200 dark:bg-gray-700`} />
                  </td>
                ))}
              </tr>
            ))}
          {records.map((row) => {
            const payment = paymentLabel(row, t);
            const auth = authBadge(row.authorizationStatus, t);

            return (
              <tr key={row._id} className="hover:bg-slate-50 dark:hover:bg-gray-800/40">
                <td className="px-2 py-2 font-medium text-gray-900 dark:text-gray-100">
                  {row.code ? (
                    <Link
                      href={`/repair-orders/${row._id}`}
                      className="block min-w-0 truncate text-teal-700 hover:underline dark:text-teal-400"
                    >
                      {row.code}
                    </Link>
                  ) : (
                    <span className="block min-w-0 truncate text-teal-700 dark:text-teal-400">
                      —
                    </span>
                  )}
                </td>
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                  {customerLabel(row)}
                </td>
                <td className="max-w-[200px] px-2 py-2 text-gray-700 dark:text-gray-300">
                  <div className="flex flex-col gap-0.5">
                    <span className="truncate">{row.vehicle?.name ?? "—"}</span>
                    {row.vehicle?.licensePlateNo ? (
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        <HoverCopyValue value={row.vehicle.licensePlateNo} />
                      </span>
                    ) : null}
                  </div>
                </td>
                <td className="px-2 py-2">
                  <RoStatusBadge name={row.workFlowStatus?.name} />
                </td>
                <td className="px-2 py-2">
                  <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${auth.className}`}>
                    {auth.text}
                  </span>
                </td>
                <td className="px-2 py-2">
                  {row.priority?.name ? (
                    <span className="inline-flex items-center gap-1.5 text-xs text-gray-700 dark:text-gray-300">
                      <span
                        className="inline-block size-2 shrink-0 rounded-full"
                        style={{ backgroundColor: row.priority.color ?? "#858585" }}
                        aria-hidden
                      />
                      {row.priority.name}
                    </span>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </td>
                <td className="px-2 py-2 text-xs text-gray-700 dark:text-gray-300">
                  {row.estimateBy ?? "—"}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">
                  {formatRoDate(row.start, locale)}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">
                  {row.invCode || "—"}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-800 dark:text-gray-200">
                  {formatCurrency(row.totalAmount, locale)}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-800 dark:text-gray-200">
                  {formatCurrency(row.amountRemaining, locale)}
                </td>
                <td className="px-2 py-2">
                  <span className={`text-xs font-medium ${payment.className}`}>
                    {payment.text}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </ScrollableTable>
  );
};
