import { poCellText } from "@/features/accounts-payable/lib/formatters";
import { sortPurchaseOrderRows } from "@/features/accounts-payable/lib/purchase-order-sort";
import type {
  EstimateOrderListRecord,
  OnlinePurchaseOrderRow,
  PartsTechQuoteEntry,
} from "@/features/accounts-payable/types";

function quoteStatusLabel(q: PartsTechQuoteEntry): string {
  if (q.isOrderCancelled === true) return "Cancelled";
  if (q.isOrderDelivered === true) return "Delivered";
  if (q.isPartialDelivered === true) return "Partially delivered";
  if (q.isOrderPlaced === true) return "Ordered";
  return "Draft";
}

export function syntheticPartsTechPoId(estimateId: string, poNumber: string): string {
  return `pt_${estimateId}_${poNumber.replace(/\s+/g, "_")}`;
}

/** Inverse of {@link syntheticPartsTechPoId} — used when opening detail without `estimateId` in the URL. */
export function parseSyntheticPartsTechPoId(
  purchaseOrderId: string
): { estimateId: string; poNumber: string } | null {
  const m = /^pt_([a-f0-9]{24})_(.+)$/i.exec(purchaseOrderId);
  const estimateId = m?.[1];
  const poSuffix = m?.[2];
  if (estimateId == null || poSuffix == null) return null;
  return { estimateId, poNumber: poSuffix.replace(/_/g, " ") };
}

function extractFromOldQuotes(
  estimate: EstimateOrderListRecord,
  estimateCode: string
): { rows: OnlinePurchaseOrderRow[]; roByPoId: Map<string, string> } {
  const quotes = estimate.oldPartsTechQoutes;
  if (!Array.isArray(quotes) || quotes.length === 0) {
    return { rows: [], roByPoId: new Map() };
  }

  const rows: OnlinePurchaseOrderRow[] = [];
  const roByPoId = new Map<string, string>();

  for (const quote of quotes) {
    const id = typeof quote._id === "string" && quote._id.length > 0 ? quote._id : undefined;
    const code = quote.partsTechPoNumber?.trim();
    if (!code) continue;

    const orders = quote.partsTechQoute?.orders;
    let total = 0;
    let supplierName = "";
    if (Array.isArray(orders)) {
      for (const o of orders) {
        const tp = o.totalPrice;
        total += typeof tp === "number" ? tp : Number(tp) || 0;
        if (!supplierName && o.supplier != null && typeof o.supplier === "object") {
          const n = o.supplier.name;
          if (typeof n === "string" && n.length > 0) supplierName = n;
        }
      }
    }

    const rowId = id ?? syntheticPartsTechPoId(estimate._id, code);
    rows.push({
      _id: rowId,
      code,
      supplier: supplierName.length > 0 ? supplierName : undefined,
      totalAmount: total > 0 ? total : undefined,
      dateOrdered: quote.partsTechOrderPlacedAt,
      deliveryDate: quote.deliveryDate,
      pOStatus: quoteStatusLabel(quote),
      source: "PartsTech",
      isOnlinePO: true,
      partsTechEstimateId: estimate._id,
    });
    if (estimateCode.length > 0) roByPoId.set(rowId, estimateCode);
  }
  return { rows, roByPoId };
}

function aggregateItemStatus(statuses: string[]): string {
  const normalized = statuses.map((s) => s.toLowerCase().trim()).filter(Boolean);
  if (normalized.some((s) => s.includes("cancel"))) return "Cancelled";
  if (normalized.every((s) => s === "delivered" || s.includes("deliver"))) return "Delivered";
  if (normalized.some((s) => s === "ordered" || s === "placed")) return "Ordered";
  if (normalized.length > 0) return normalized[0] ?? "Draft";
  return "Draft";
}

function extractFromServiceItems(
  estimate: EstimateOrderListRecord,
  estimateCode: string
): { rows: OnlinePurchaseOrderRow[]; roByPoId: Map<string, string> } {
  const services = estimate.services;
  if (!Array.isArray(services)) {
    return { rows: [], roByPoId: new Map() };
  }

  type Group = {
    items: { cost: number; qty: number; orderingStatus: string; supplierName: string }[];
  };
  const byPo = new Map<string, Group>();

  for (const svc of services) {
    const items = svc.items;
    if (!Array.isArray(items)) continue;
    for (const item of items) {
      const po = typeof item.poNumber === "string" ? item.poNumber.trim() : "";
      if (po === "") continue;

      const cost = typeof item.cost === "number" ? item.cost : Number(item.cost) || 0;
      const qty = typeof item.quantity === "number" ? item.quantity : Number(item.quantity) || 0;
      const orderingStatus =
        typeof item.orderingStatus === "string" ? item.orderingStatus : "";
      let supplierName = "";
      const sup = item.supplier;
      if (sup != null && typeof sup === "object" && "name" in sup) {
        const n = (sup as { name?: unknown }).name;
        if (typeof n === "string") supplierName = n.trim();
      }

      let g = byPo.get(po);
      if (!g) {
        g = { items: [] };
        byPo.set(po, g);
      }
      g.items.push({ cost, qty, orderingStatus, supplierName });
    }
  }

  const rows: OnlinePurchaseOrderRow[] = [];
  const roByPoId = new Map<string, string>();

  for (const [poNumber, group] of byPo) {
    let total = 0;
    let supplierName = "";
    const statuses: string[] = [];
    for (const row of group.items) {
      total += row.cost * row.qty;
      statuses.push(row.orderingStatus);
      if (!supplierName && row.supplierName.length > 0) supplierName = row.supplierName;
    }

    let pOStatus = aggregateItemStatus(statuses);
    if (estimate.isOrderCancelled === true) pOStatus = "Cancelled";
    else if (estimate.isOrderDelivered === true) pOStatus = "Delivered";

    const rowId = syntheticPartsTechPoId(estimate._id, poNumber);
    rows.push({
      _id: rowId,
      code: poNumber,
      supplier: supplierName.length > 0 ? supplierName : undefined,
      totalAmount: total > 0 ? Math.round(total * 100) / 100 : undefined,
      dateOrdered: estimate.createdAt,
      pOStatus,
      source: "PartsTech",
      isOnlinePO: true,
      partsTechEstimateId: estimate._id,
    });
    if (estimateCode.length > 0) roByPoId.set(rowId, estimateCode);
  }
  return { rows, roByPoId };
}

export interface ExtractPartsTechPurchaseOrdersResult {
  rows: OnlinePurchaseOrderRow[];
  /** Repair order code (`estimate.code`) per PartsTech row, for client-side search. */
  estimateCodeByPoId: Map<string, string>;
}

/**
 * Builds one row per PartsTech PO from estimate list records (quotes if present, else service line items).
 */
export function extractPartsTechPurchaseOrders(
  records: EstimateOrderListRecord[]
): ExtractPartsTechPurchaseOrdersResult {
  const byId = new Map<string, OnlinePurchaseOrderRow>();
  const estimateCodeByPoId = new Map<string, string>();

  for (const estimate of records) {
    const estimateCode = typeof estimate.code === "string" ? estimate.code : "";

    const fromQuotes = extractFromOldQuotes(estimate, estimateCode);
    if (fromQuotes.rows.length > 0) {
      for (const row of fromQuotes.rows) {
        byId.set(row._id, row);
      }
      for (const [id, code] of fromQuotes.roByPoId) {
        estimateCodeByPoId.set(id, code);
      }
      continue;
    }

    const fromItems = extractFromServiceItems(estimate, estimateCode);
    for (const row of fromItems.rows) {
      byId.set(row._id, row);
    }
    for (const [id, code] of fromItems.roByPoId) {
      estimateCodeByPoId.set(id, code);
    }
  }

  return { rows: [...byId.values()], estimateCodeByPoId };
}

export function filterPartsTechPos(
  rows: OnlinePurchaseOrderRow[],
  search: string,
  estimateCodeByPoId: Map<string, string>
): OnlinePurchaseOrderRow[] {
  const q = search.trim().toLowerCase();
  if (q === "") return rows;

  return rows.filter((row) => {
    const code = (row.code ?? "").toLowerCase();
    const supplier = poCellText(row.supplier).toLowerCase();
    const ro = (estimateCodeByPoId.get(row._id) ?? "").toLowerCase();
    return code.includes(q) || supplier.includes(q) || ro.includes(q);
  });
}

export function sortPartsTechPurchaseOrders(
  rows: OnlinePurchaseOrderRow[],
  sortField: string,
  sortOrder: 1 | -1
): OnlinePurchaseOrderRow[] {
  return sortPurchaseOrderRows(rows, sortField, sortOrder);
}