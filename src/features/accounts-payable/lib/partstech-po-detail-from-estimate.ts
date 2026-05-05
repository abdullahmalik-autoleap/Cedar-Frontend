import {
  parseSyntheticPartsTechPoId,
  syntheticPartsTechPoId,
} from "@/features/accounts-payable/lib/extract-partstech-pos";
import { poCellText } from "@/features/accounts-payable/lib/formatters";
import type {
  EstimateOrderListRecord,
  PartsTechQuoteEntry,
  PurchaseOrderDetail,
  PurchaseOrderItem,
} from "@/features/accounts-payable/types";

function quoteStatusLabel(q: PartsTechQuoteEntry): string {
  if (q.isOrderCancelled === true) return "Cancelled";
  if (q.isOrderDelivered === true) return "Delivered";
  if (q.isPartialDelivered === true) return "Partially delivered";
  if (q.isOrderPlaced === true) return "Ordered";
  return "Draft";
}

function aggregateItemStatus(statuses: string[]): string {
  const normalized = statuses.map((s) => s.toLowerCase().trim()).filter(Boolean);
  if (normalized.some((s) => s.includes("cancel"))) return "Cancelled";
  if (normalized.every((s) => s === "delivered" || s.includes("deliver"))) return "Delivered";
  if (normalized.some((s) => s === "ordered" || s === "placed")) return "Ordered";
  if (normalized.length > 0) return normalized[0] ?? "Draft";
  return "Draft";
}

function detailFromQuote(
  quote: PartsTechQuoteEntry,
  estimate: EstimateOrderListRecord
): PurchaseOrderDetail {
  const code = quote.partsTechPoNumber?.trim();
  const rowId =
    typeof quote._id === "string" && quote._id.length > 0
      ? quote._id
      : code != null && code.length > 0
        ? syntheticPartsTechPoId(estimate._id, code)
        : estimate._id;

  let supplierName = "";
  const items: PurchaseOrderItem[] = [];
  let line = 0;
  let partsSubtotal = 0;

  const orders = quote.partsTechQoute?.orders;
  if (Array.isArray(orders)) {
    for (const order of orders) {
      if (!supplierName && order.supplier != null && typeof order.supplier === "object") {
        const n = order.supplier.name;
        if (typeof n === "string" && n.length > 0) supplierName = n;
      }
      const parts = order.parts;
      if (!Array.isArray(parts)) continue;
      for (const raw of parts) {
        if (raw == null || typeof raw !== "object") continue;
        const p = raw as Record<string, unknown>;
        const qty = typeof p.quantity === "number" ? p.quantity : Number(p.quantity) || 0;
        let cost = 0;
        const priceObj = p.price;
        if (priceObj != null && typeof priceObj === "object") {
          const pr = priceObj as Record<string, unknown>;
          if (typeof pr.price === "number") cost = pr.price;
          else if (typeof pr.cost === "number") cost = pr.cost;
        }
        const partNum =
          typeof p.partNumber === "string"
            ? p.partNumber
            : typeof p.code === "string"
              ? p.code
              : undefined;
        const title =
          typeof p.description === "string"
            ? p.description
            : typeof p.title === "string"
              ? p.title
              : undefined;
        let subTotal: number;
        if (typeof p.lineTotal === "number") subTotal = p.lineTotal;
        else subTotal = cost * qty;
        partsSubtotal += subTotal;
        line += 1;
        items.push({
          _id: `pt-line-${line}`,
          type: typeof p.type === "string" ? p.type : "Part",
          code: partNum ?? "",
          title: title ?? "",
          quantity: qty,
          cost,
          subTotal,
        });
      }
    }
  }

  let orderTotals = 0;
  if (Array.isArray(orders)) {
    for (const o of orders) {
      const tp = o.totalPrice;
      orderTotals += typeof tp === "number" ? tp : Number(tp) || 0;
    }
  }
  const grand = orderTotals > 0 ? orderTotals : partsSubtotal;

  return {
    _id: rowId,
    code,
    pOStatus: quoteStatusLabel(quote),
    dateOrdered: quote.partsTechOrderPlacedAt,
    dueDate: quote.deliveryDate,
    deliveryDate: quote.deliveryDate,
    isOnlinePO: true,
    source: "PartsTech",
    supplier: supplierName.length > 0 ? { name: supplierName } : undefined,
    items,
    total: {
      grand,
      afterTax: grand,
      unpaid: grand,
      paid: 0,
    },
  };
}

function detailFromServiceItems(
  estimate: EstimateOrderListRecord,
  poNumber: string
): PurchaseOrderDetail | null {
  const services = estimate.services;
  if (!Array.isArray(services)) return null;

  const items: PurchaseOrderItem[] = [];
  let line = 0;
  let total = 0;
  let supplierName = "";
  const statuses: string[] = [];

  for (const svc of services) {
    const svcItems = svc.items;
    if (!Array.isArray(svcItems)) continue;
    for (const item of svcItems) {
      const po = typeof item.poNumber === "string" ? item.poNumber.trim() : "";
      if (po !== poNumber) continue;

      const qty = typeof item.quantity === "number" ? item.quantity : Number(item.quantity) || 0;
      const cost = typeof item.cost === "number" ? item.cost : Number(item.cost) || 0;
      const sub = cost * qty;
      total += sub;
      line += 1;
      if (typeof item.orderingStatus === "string") statuses.push(item.orderingStatus);
      if (!supplierName && item.supplier != null && typeof item.supplier === "object") {
        const n = (item.supplier as { name?: unknown }).name;
        if (typeof n === "string" && n.length > 0) supplierName = n;
      }
      items.push({
        _id: `pt-line-${line}`,
        type: typeof item.type === "string" ? item.type : "Part",
        code: poCellText(item.title),
        title: typeof item.title === "string" ? item.title : "",
        quantity: qty,
        cost,
        subTotal: Math.round(sub * 100) / 100,
      });
    }
  }

  if (items.length === 0) return null;

  let pOStatus = aggregateItemStatus(statuses);
  if (estimate.isOrderCancelled === true) pOStatus = "Cancelled";
  else if (estimate.isOrderDelivered === true) pOStatus = "Delivered";

  const rounded = Math.round(total * 100) / 100;
  const rowId = syntheticPartsTechPoId(estimate._id, poNumber);
  return {
    _id: rowId,
    code: poNumber,
    pOStatus,
    dateOrdered: estimate.createdAt,
    isOnlinePO: true,
    source: "PartsTech",
    supplier: supplierName.length > 0 ? { name: supplierName } : undefined,
    items,
    total: {
      grand: rounded,
      afterTax: rounded,
      unpaid: rounded,
      paid: 0,
    },
  };
}

export function resolvePartsTechEstimateId(
  purchaseOrderId: string,
  explicitEstimateId: string | null | undefined
): string | null {
  const trimmed = explicitEstimateId?.trim();
  if (trimmed && trimmed.length > 0) return trimmed;
  return parseSyntheticPartsTechPoId(purchaseOrderId)?.estimateId ?? null;
}

/**
 * Builds AP PO detail from a loaded estimate when the list row id is a PartsTech quote id or synthetic `pt_` id.
 */
export function purchaseOrderDetailFromPartsTechEstimate(
  estimate: EstimateOrderListRecord,
  purchaseOrderId: string
): PurchaseOrderDetail | null {
  const quotes = estimate.oldPartsTechQoutes;
  if (Array.isArray(quotes)) {
    for (const q of quotes) {
      if (q._id === purchaseOrderId) {
        return detailFromQuote(q, estimate);
      }
    }
    for (const q of quotes) {
      const code = q.partsTechPoNumber?.trim();
      if (!code) continue;
      const syntheticId = q._id ?? syntheticPartsTechPoId(estimate._id, code);
      if (syntheticId === purchaseOrderId) {
        return detailFromQuote(q, estimate);
      }
    }
  }

  const parsed = parseSyntheticPartsTechPoId(purchaseOrderId);
  if (parsed != null && parsed.estimateId === estimate._id) {
    return detailFromServiceItems(estimate, parsed.poNumber);
  }

  return null;
}
