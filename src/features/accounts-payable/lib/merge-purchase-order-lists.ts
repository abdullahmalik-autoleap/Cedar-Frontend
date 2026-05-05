import { sortPurchaseOrderRows } from "@/features/accounts-payable/lib/purchase-order-sort";
import type { OrderSource, PurchaseOrderRow } from "@/features/accounts-payable/types";

/** Client-side tag so merged lists can show manual vs online in one table. */
export type TaggedPurchaseOrderRow = PurchaseOrderRow & {
  _orderSource: Exclude<OrderSource, "all">;
  /** Set on PartsTech rows from estimates — detail uses `GET /estimates/:id`. */
  partsTechEstimateId?: string;
  /** Repair order code (`estimate.code`) from PartsTech extraction — list display only. */
  roCode?: string;
};

export function tagManualRows(rows: PurchaseOrderRow[]): TaggedPurchaseOrderRow[] {
  return rows.map((r) => ({ ...r, _orderSource: "manual" }));
}

export function tagOnlineRows(
  rows: PurchaseOrderRow[],
  estimateCodeByPoId?: Map<string, string>
): TaggedPurchaseOrderRow[] {
  return rows.map((r) => {
    const roCode = estimateCodeByPoId?.get(r._id);
    return {
      ...r,
      _orderSource: "online",
      ...(roCode != null && roCode.length > 0 ? { roCode } : {}),
    };
  });
}

/**
 * Stable secondary sort by _id when primary keys are equal.
 */
export function mergeAndSortPurchaseOrders(
  manual: TaggedPurchaseOrderRow[],
  online: TaggedPurchaseOrderRow[],
  sortField: string,
  sortOrder: 1 | -1
): TaggedPurchaseOrderRow[] {
  return sortPurchaseOrderRows([...manual, ...online], sortField, sortOrder);
}
