import { poCellText } from "@/features/accounts-payable/lib/formatters";
import type { PurchaseOrderRow } from "@/features/accounts-payable/types";

/**
 * Draft rows and POs with no order date sort ahead when the list is ordered by
 * order date (newest first) so open work stays visible.
 */
export function isPurchaseOrderDraftOrUndated(row: PurchaseOrderRow): boolean {
  const d = row.dateOrdered;
  if (d == null || String(d).trim() === "") return true;
  const s = poCellText(row.pOStatus).toLowerCase();
  if (s === "") return true;
  return s.includes("draft");
}

function getSortComparable(row: PurchaseOrderRow, field: string): string | number {
  switch (field) {
    case "code":
      return poCellText(row.code).toLowerCase();
    case "dateOrdered":
      return row.dateOrdered ?? "";
    case "dueDate":
      return row.dueDate ?? "";
    case "billNumber":
      return poCellText(row.billNumber).toLowerCase();
    case "supplier":
      return poCellText(row.supplier).toLowerCase();
    case "totalAmount": {
      const n = row.totalAmount;
      return typeof n === "number" ? n : Number(n) || 0;
    }
    default:
      return poCellText(row.code).toLowerCase();
  }
}

function compareOrderDateField(
  a: PurchaseOrderRow,
  b: PurchaseOrderRow,
  sortOrder: 1 | -1
): number {
  if (sortOrder === -1) {
    const ta = isPurchaseOrderDraftOrUndated(a) ? 0 : 1;
    const tb = isPurchaseOrderDraftOrUndated(b) ? 0 : 1;
    if (ta !== tb) return ta - tb;
  }
  const as = String(a.dateOrdered ?? "");
  const bs = String(b.dateOrdered ?? "");
  const cmp = as === bs ? 0 : as < bs ? -1 : 1;
  return sortOrder === 1 ? cmp : -cmp;
}

/**
 * Shared list comparator for manual rows, PartsTech rows, and merged views.
 */
export function comparePurchaseOrdersForList<T extends PurchaseOrderRow>(
  a: T,
  b: T,
  sortField: string,
  sortOrder: 1 | -1
): number {
  if (sortField === "dateOrdered") {
    const primary = compareOrderDateField(a, b, sortOrder);
    if (primary !== 0) return primary;
    return (a._id ?? "").localeCompare(b._id ?? "");
  }

  const av = getSortComparable(a, sortField);
  const bv = getSortComparable(b, sortField);
  let cmp: number;
  if (typeof av === "number" && typeof bv === "number") {
    cmp = av === bv ? 0 : av < bv ? -1 : 1;
  } else {
    const as = String(av);
    const bs = String(bv);
    cmp = as === bs ? 0 : as < bs ? -1 : 1;
  }
  const directed = sortOrder === 1 ? cmp : -cmp;
  if (directed !== 0) return directed;
  return (a._id ?? "").localeCompare(b._id ?? "");
}

export function sortPurchaseOrderRows<T extends PurchaseOrderRow>(
  rows: T[],
  sortField: string,
  sortOrder: 1 | -1
): T[] {
  const out = [...rows];
  out.sort((a, b) => comparePurchaseOrdersForList(a, b, sortField, sortOrder));
  return out;
}
