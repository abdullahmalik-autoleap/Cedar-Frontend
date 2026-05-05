"use client";

import type {
  InventoryReturnRecord,
  PaginatedListResponse,
  ReturnRefundFormValues,
  ReturnStatusTransition,
  UpdateReturnStatusRefundBody,
} from "@/features/inventory/types";

// ── Types ────────────────────────────────────────────

export type ChangeReturnStatusVariables =
  | { recordId: string; next: "shipped" | "delivered" }
  | {
      recordId: string;
      next: "refunded";
      record: InventoryReturnRecord;
      refund: ReturnRefundFormValues;
    };

interface MutationContext {
  snapshots: Array<[unknown, PaginatedListResponse<InventoryReturnRecord> | undefined]>;
}

// ── Hook ─────────────────────────────────────────────

export function useReturnStatusMutation(
  _companyId: string | null,
  _shopId: string | null
) {
  return {
    mutate: (_vars: ChangeReturnStatusVariables, _options?: { onSuccess?: () => void }) => {},
    mutateAsync: async (_vars: ChangeReturnStatusVariables) => ({} as InventoryReturnRecord),
    isPending: false,
    isError: false,
    error: null,
    reset: () => {},
  };
}

// ── Helpers ──────────────────────────────────────────

export function buildRefundApiBody(
  record: InventoryReturnRecord,
  refund: ReturnRefundFormValues
): UpdateReturnStatusRefundBody {
  const taxRateValue = record.taxRate?.value ?? 0;
  const taxAmount = record.isTaxable ? (record.cost * taxRateValue) / 100 : 0;
  const totalCostPerUnit = record.cost + taxAmount;
  const totalReturnValue = record.itemReturnQty * totalCostPerUnit;
  return {
    returnStatus: "refunded",
    itemId: record._id,
    itemName: record.title ?? "",
    supplierName: record.supplier?.name ?? "",
    itemNumber: record.code ?? "",
    supplierInvNum: record.supplierInvoiceNo ?? "",
    qtyReturned: record.itemReturnQty,
    totalReturnValue,
    refundedAmount: refund.refundedAmount,
    creditNo: refund.creditNo.trim(),
    refundedDate: refund.refundedDate,
    notes: refund.notes?.trim() ?? "",
  };
}

function optimisticPatch(
  record: InventoryReturnRecord,
  next: ReturnStatusTransition,
  refund?: ReturnRefundFormValues
): Partial<InventoryReturnRecord> {
  const nowIso = new Date().toISOString();
  const patch: Partial<InventoryReturnRecord> = { itemReturnStatus: next };

  if (next === "shipped" && !record.shippedDate) {
    patch.shippedDate = nowIso;
  }

  if (next === "delivered") {
    if (!record.shippedDate) patch.shippedDate = nowIso;
    if (!record.deliveredDate) patch.deliveredDate = nowIso;
  }

  if (next === "refunded") {
    if (!record.shippedDate) patch.shippedDate = nowIso;
    if (!record.deliveredDate) patch.deliveredDate = nowIso;
    const refundDateTrimmed = refund?.refundedDate?.trim() ?? "";
    const rDate =
      refundDateTrimmed.length > 0 ? `${refundDateTrimmed}T12:00:00.000Z` : nowIso;
    patch.returnRefundInfo = {
      refundedAmount: refund?.refundedAmount ?? record.returnRefundInfo?.refundedAmount ?? 0,
      refundedDate: rDate,
      creditNo: refund?.creditNo ?? record.returnRefundInfo?.creditNo,
    };
  }

  return patch;
}

function patchReturnList(
  prev: PaginatedListResponse<InventoryReturnRecord> | undefined,
  recordId: string,
  next: ReturnStatusTransition,
  refund?: ReturnRefundFormValues
): PaginatedListResponse<InventoryReturnRecord> | undefined {
  if (!prev) return prev;

  let changed = false;
  const records = prev.records.map((record) => {
    if (record._id !== recordId) return record;
    changed = true;
    return { ...record, ...optimisticPatch(record, next, refund) };
  });

  return changed ? { ...prev, records } : prev;
}

function mergeServerRecord(
  prev: PaginatedListResponse<InventoryReturnRecord> | undefined,
  recordId: string,
  data: InventoryReturnRecord
): PaginatedListResponse<InventoryReturnRecord> | undefined {
  if (!prev) return prev;

  let changed = false;
  const records = prev.records.map((record) => {
    if (record._id !== recordId) return record;
    changed = true;
    return { ...record, ...data };
  });

  return changed ? { ...prev, records } : prev;
}

// Keep MutationContext type available for potential re-integration
void ({} as MutationContext);
void patchReturnList;
void mergeServerRecord;
