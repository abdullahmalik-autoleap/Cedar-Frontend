"use client";

import { format, parseISO } from "date-fns";
import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";

import { formatCurrency } from "@/shared/lib/format-currency";
import { ScrollableTable } from "@/shared/components/ui/scrollable-table";
import { SortableTh } from "@/shared/components/ui/sortable-th";

import type { ReturnTabType } from "@/features/inventory/hooks/use-inventory-returns";
import type { InventoryReturnRecord, ReturnRefundFormValues } from "@/features/inventory/types";

import { RefundDetailsDialog } from "./refund-details-dialog";
import { ReturnStatusDropdown } from "./return-status-dropdown";

// ── Types ────────────────────────────────────────────

interface ReturnsTableProps {
  records: InventoryReturnRecord[];
  sortField: string;
  sortOrder: 1 | -1;
  onSort: (field: string) => void;
  loading: boolean;
  returnTab: ReturnTabType;
  changeReturnStatus?: (recordId: string, next: "shipped" | "delivered") => void;
  completeReturnRefund?: (
    record: InventoryReturnRecord,
    refund: ReturnRefundFormValues,
    onSuccess?: () => void
  ) => void;
  returnStatusMutationPending?: boolean;
}

// ── Cell classes ─────────────────────────────────────

const TH =
  "border-b border-slate-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 whitespace-nowrap dark:border-[#243044] dark:text-slate-400";
const TH_R =
  "border-b border-slate-200 px-2 py-2 text-right text-xs font-semibold uppercase tracking-wide text-slate-500 whitespace-nowrap dark:border-[#243044] dark:text-slate-400";
const TD = "px-2 py-2 text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap";
const TD_MONO = "px-2 py-2 font-mono text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap";
const TD_MONO_R = "px-2 py-2 font-mono text-xs text-slate-800 dark:text-slate-200 text-right whitespace-nowrap";

// ── Helpers ──────────────────────────────────────────

function totalReturnValueForRow(row: InventoryReturnRecord): number {
  const taxRateValue = row.taxRate?.value ?? 0;
  const taxAmount = row.isTaxable ? (row.cost * taxRateValue) / 100 : 0;
  const totalCostPerUnit = row.cost + taxAmount;
  return row.itemReturnQty * totalCostPerUnit;
}

// ── Component ────────────────────────────────────────

export const ReturnsTable = ({
  records,
  sortField,
  sortOrder,
  onSort,
  loading,
  returnTab,
  changeReturnStatus,
  completeReturnRefund,
  returnStatusMutationPending = false,
}: ReturnsTableProps) => {
  const t = useTranslations("inventory");
  const locale = useLocale();
  const asc = t("sortAsc");
  const desc = t("sortDesc");
  const showRoColumn = returnTab === "ro";

  const [refundTarget, setRefundTarget] = useState<InventoryReturnRecord | null>(null);

  const refundDefaultAmount = useMemo(() => {
    if (!refundTarget) return 0;
    return totalReturnValueForRow(refundTarget);
  }, [refundTarget]);

  const canMutateStatus = Boolean(changeReturnStatus ?? completeReturnRefund);

  return (
    <>
      <ScrollableTable loading={loading}>
        <table className="min-w-full border-collapse text-sm">
          <thead className="sticky top-0 z-10">
            <tr className="bg-slate-50 dark:bg-[#1A2234]">
              <th scope="col" className={TH}>
                {t("colType")}
              </th>
              <SortableTh
                label={t("colItemName")}
                field="title"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={asc}
                sortDescLabel={desc}
                className="border-b border-slate-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 whitespace-nowrap dark:border-[#243044] dark:text-slate-400"
              />
              {showRoColumn ? (
                <th scope="col" className={TH}>
                  {t("colRoNumber")}
                </th>
              ) : null}
              <th scope="col" className={TH}>
                {t("colItemOrderNo")}
              </th>
              <th scope="col" className={TH}>
                {t("colPoNumber")}
              </th>

              <th scope="col" className={TH}>
                {t("colSupplier")}
              </th>
              <th scope="col" className={TH}>
                {t("colInvoiceNumber")}
              </th>
              <th scope="col" className={TH}>
                {t("colCreditNo")}
              </th>

              <th scope="col" className={TH}>
                {t("colTaxableFlag")}
              </th>
              <th scope="col" className={TH_R}>
                {t("colTaxRate")}
              </th>
              <th scope="col" className={TH_R}>
                {t("colCostPerUnit")}
              </th>
              <th scope="col" className={TH_R}>
                {t("colTaxAmountPerUnit")}
              </th>
              <th scope="col" className={TH_R}>
                {t("colTotalCostPerUnit")}
              </th>

              <SortableTh
                label={t("colQtyOrdered")}
                field="qtyOrdered"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={asc}
                sortDescLabel={desc}
                className={TH_R}
              />
              <SortableTh
                label={t("colReturnQty")}
                field="itemReturnQty"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={asc}
                sortDescLabel={desc}
                className={TH_R}
              />
              <th scope="col" className={TH_R}>
                {t("colTotalReturnValue")}
              </th>
              <th scope="col" className={TH_R}>
                {t("colRefundAmount")}
              </th>

              <th scope="col" className={TH}>
                {t("colReturnStatus")}
              </th>
              <SortableTh
                label={t("colMarkedForReturnDate")}
                field="markedForReturnDate"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={asc}
                sortDescLabel={desc}
                className={TH}
              />
              <SortableTh
                label={t("colReturnCreationDate")}
                field="createdAt"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={asc}
                sortDescLabel={desc}
                className={TH}
              />
              <th scope="col" className={TH}>
                {t("colReturnShippedDate")}
              </th>
              <th scope="col" className={TH}>
                {t("colReturnDeliveredDate")}
              </th>
              <th scope="col" className={TH}>
                {t("colReturnRefundDate")}
              </th>
              <th scope="col" className={TH}>
                {t("colSupplierInvoiceDate")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-[#1A2234]">
            {records.map((row) => {
              const taxRateValue = row.taxRate?.value ?? 0;
              const taxAmount = row.isTaxable ? (row.cost * taxRateValue) / 100 : 0;
              const totalCostPerUnit = row.cost + taxAmount;
              const totalReturnValue = row.itemReturnQty * totalCostPerUnit;
              const refundAmount = row.returnRefundInfo?.refundedAmount;
              const creditNo = row.returnRefundInfo?.creditNo;

              return (
                <tr key={row._id} className="hover:bg-slate-50 dark:hover:bg-[#1A2234]/60">
                  <td className={TD}>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-[#243044] dark:text-slate-300">
                      {row.type || row.orderType || "—"}
                    </span>
                  </td>

                  <td className="px-2 py-2 whitespace-nowrap">
                    <span
                      className="block max-w-[220px] truncate text-xs font-medium text-slate-900 dark:text-slate-100"
                      title={row.title}
                    >
                      {row.title || "—"}
                    </span>
                  </td>

                  {showRoColumn ? <td className={TD_MONO}>{row.orderCode || "—"}</td> : null}

                  <td className={TD_MONO}>{row.code || "—"}</td>

                  <td className={TD_MONO}>{row.poNumber || "—"}</td>

                  <td className={TD}>
                    <span className="block max-w-[160px] truncate" title={row.supplier?.name}>
                      {row.supplier?.name || "—"}
                    </span>
                  </td>

                  <td className={TD_MONO}>{row.supplierInvoiceNo || "—"}</td>

                  <td className={TD_MONO}>{creditNo || "—"}</td>

                  <td className={TD}>
                    <TaxableFlag isTaxable={row.isTaxable} />
                  </td>

                  <td className={TD_MONO_R}>{fmtPct(taxRateValue)}</td>

                  <td className={TD_MONO_R}>{formatCurrency(row.cost, locale)}</td>

                  <td className={TD_MONO_R}>{formatCurrency(taxAmount, locale)}</td>

                  <td className={TD_MONO_R}>{formatCurrency(totalCostPerUnit, locale)}</td>

                  <td className={TD_MONO_R}>{row.qtyOrdered ?? "—"}</td>

                  <td className={TD_MONO_R}>{row.itemReturnQty}</td>

                  <td className={TD_MONO_R}>{formatCurrency(totalReturnValue, locale)}</td>

                  <td className={TD_MONO_R}>{formatCurrency(refundAmount ?? 0, locale)}</td>

                  <td className={TD}>
                    <ReturnStatusDropdown
                      value={row.itemReturnStatus}
                      disabled={!canMutateStatus || returnStatusMutationPending}
                      onShippedOrDelivered={
                        changeReturnStatus
                          ? (next) => changeReturnStatus(row._id, next)
                          : undefined
                      }
                      onRefundedClick={
                        completeReturnRefund ? () => setRefundTarget(row) : undefined
                      }
                    />
                  </td>

                  <td className={TD_MONO}>{fmtDate(row.itemReturnDate, locale)}</td>

                  <td className={TD_MONO}>{fmtDate(row.createdAt ?? row.itemReturnDate, locale)}</td>

                  <td className={TD_MONO}>{fmtDate(row.shippedDate, locale)}</td>

                  <td className={TD_MONO}>{fmtDate(row.deliveredDate, locale)}</td>

                  <td className={TD_MONO}>{fmtDate(row.returnRefundInfo?.refundedDate, locale)}</td>

                  <td className={TD_MONO}>{fmtDate(row.itemReturnDate, locale)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </ScrollableTable>

      <RefundDetailsDialog
        open={refundTarget != null}
        record={refundTarget}
        defaultRefundedAmount={refundDefaultAmount}
        isSubmitting={returnStatusMutationPending}
        onClose={() => setRefundTarget(null)}
        onSubmitRefund={(record, values) => {
          completeReturnRefund?.(record, values, () => setRefundTarget(null));
        }}
      />
    </>
  );
};

function fmtDate(iso: string | null | undefined, locale: string): string {
  if (!iso) return "—";
  try {
    return format(parseISO(iso), locale.startsWith("fr") ? "d MMM yyyy" : "MMM d, yyyy");
  } catch {
    return "—";
  }
}

function fmtPct(value: number): string {
  return `${value}%`;
}

function TaxableFlag({ isTaxable }: { isTaxable: boolean }) {
  const t = useTranslations("inventory");
  return (
    <span
      className={
        isTaxable ? "text-amber-700 dark:text-amber-400" : "text-slate-500 dark:text-slate-400"
      }
    >
      {isTaxable ? t("retTaxable") : t("retNonTaxable")}
    </span>
  );
}
