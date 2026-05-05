import { getEstimateById } from "./mock-api";
import type { RequestScope } from "./mock-types";
import type { PartsTechQuoteEntry } from "./mock-types";

import type { RepairOrderConcernDraft } from "./repair-order-concern-draft";

interface ExistingPendingPartsItem {
  itemSourceId?: string;
  poNumber?: string;
}

export interface PartsTechPendingItem {
  key: string;
  title: string;
  subtitle?: string;
  quantity: number;
  unitPrice: number;
  supplierName?: string;
  poNumber?: string;
  itemSourceId?: string;
  imgUrl?: string;
  lineCartId?: string;
  storeId?: string;
  orderItemId?: string;
}

export interface ExtractResult {
  items: PartsTechPendingItem[];
  /** `true` when the estimate has an active PartsTech quote with data. */
  hasQuote: boolean;
}

function parseNumber(value: unknown, fallback: number): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const next = Number(value);
    if (Number.isFinite(next)) return next;
  }
  return fallback;
}

function parseString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
}

function buildDedupeKeys(input: { itemSourceId?: string; poNumber?: string; orderItemId?: string }): string[] {
  const keys: string[] = [];
  if (input.itemSourceId) keys.push(`itemSourceId:${input.itemSourceId}`);
  if (input.poNumber) keys.push(`poNumber:${input.poNumber}`);
  if (input.orderItemId) keys.push(`orderItemId:${input.orderItemId}`);
  return keys;
}

/**
 * Extracts parts from the active `partsTechQoute` on the estimate.
 * This is the primary source — populated immediately when the user
 * submits their cart on PartsTech.
 *
 * Shape: `partsTechQoute.orders[].parts[]` where each part has:
 *   partName, partNumber, price.cost, quantity, supplier (from order),
 *   imageUrl, orderItemId, lineCardId, etc.
 */
function extractPartsFromActiveQuote(
  raw: Record<string, unknown>,
  existingKeys: Set<string>,
  pending: PartsTechPendingItem[]
): void {
  const quote = raw.partsTechQoute;
  if (quote == null || typeof quote !== "object") return;

  const quoteObj = quote as Record<string, unknown>;
  const orders = quoteObj.orders;
  if (!Array.isArray(orders)) return;

  const topPoNumber = parseString(raw.partsTechPoNumber);

  for (const order of orders as Record<string, unknown>[]) {
    const orderPoNumber = parseString(order.poNumber) ?? topPoNumber;
    const orderSupplier =
      order.supplier != null && typeof order.supplier === "object"
        ? parseString((order.supplier as Record<string, unknown>).name)
        : undefined;

    const parts = Array.isArray(order.parts) ? (order.parts as Record<string, unknown>[]) : [];

    for (const part of parts) {
      const orderItemId = parseString(part.orderItemId);
      const partId = parseString(part.partId);
      const itemSourceId = orderItemId ?? partId;
      const lineCartId = String(part.lineCardId ?? "");

      const dedupeKeys = buildDedupeKeys({ itemSourceId, poNumber: orderPoNumber, orderItemId });
      if (dedupeKeys.some((key) => existingKeys.has(key))) continue;

      const title = parseString(part.partName) ?? "PartsTech Part";
      const partNumber = parseString(part.partNumber);
      const subtitle = [orderSupplier, partNumber, orderPoNumber].filter(Boolean).join(" • ");

      const priceObj = part.price != null && typeof part.price === "object" ? (part.price as Record<string, unknown>) : null;
      const unitPrice = priceObj ? parseNumber(priceObj.cost ?? priceObj.price, 0) : parseNumber(part.price, 0);

      pending.push({
        key: `${itemSourceId ?? orderPoNumber ?? title}:${pending.length.toString()}`,
        title,
        subtitle: subtitle.length > 0 ? subtitle : undefined,
        quantity: parseNumber(part.quantity, 1),
        unitPrice,
        supplierName: orderSupplier,
        poNumber: orderPoNumber,
        itemSourceId,
        imgUrl: parseString(part.imageUrl) ?? parseString(part.imgUrl),
        lineCartId: lineCartId.length > 0 ? lineCartId : undefined,
        storeId: parseString(part.storeId),
        orderItemId,
      });
      for (const key of dedupeKeys) existingKeys.add(key);
    }
  }
}

/**
 * Fallback: extracts from `oldPartsTechQoutes[]` (historical placed orders).
 */
function extractPartsFromOldQuoteEntries(
  quotes: PartsTechQuoteEntry[],
  existingKeys: Set<string>,
  pending: PartsTechPendingItem[]
): void {
  for (const quote of quotes) {
    const quotePoNumber = parseString(quote.partsTechPoNumber);
    const orders = quote.partsTechQoute?.orders;
    if (!Array.isArray(orders)) continue;

    for (const order of orders) {
      const orderPoNumber = parseString(order.poNumber) ?? quotePoNumber;
      const orderSupplier =
        order.supplier != null && typeof order.supplier === "object"
          ? parseString(order.supplier.name)
          : undefined;

      const parts = Array.isArray(order.parts) ? (order.parts as Record<string, unknown>[]) : [];
      for (const part of parts) {
        const title = parseString(part.partName) ?? parseString(part.description) ?? parseString(part.name) ?? "PartsTech Part";
        const itemSourceId = parseString(part.orderItemId) ?? parseString(part._id) ?? parseString(part.partId);
        const dedupeKeys = buildDedupeKeys({ itemSourceId, poNumber: orderPoNumber });
        if (dedupeKeys.some((key) => existingKeys.has(key))) continue;

        const priceObj = part.price != null && typeof part.price === "object" ? (part.price as Record<string, unknown>) : null;
        const unitPrice = priceObj ? parseNumber(priceObj.cost ?? priceObj.price, 0) : parseNumber(part.price ?? part.cost, 0);

        pending.push({
          key: `${itemSourceId ?? orderPoNumber ?? title}:${pending.length.toString()}`,
          title,
          subtitle: [orderSupplier, orderPoNumber].filter(Boolean).join(" • ") || undefined,
          quantity: parseNumber(part.quantity ?? part.count, 1),
          unitPrice,
          supplierName: orderSupplier,
          poNumber: orderPoNumber,
          itemSourceId,
          imgUrl: parseString(part.imageUrl) ?? parseString(part.imgUrl),
          lineCartId: parseString(part.lineCardId),
          storeId: parseString(part.storeId),
          orderItemId: parseString(part.orderItemId),
        });
        for (const key of dedupeKeys) existingKeys.add(key);
      }
    }
  }
}

export async function extractPartsTechItemsFromEstimate(input: {
  estimateId: string;
  scope: RequestScope;
  drafts: RepairOrderConcernDraft[];
  pendingItems?: ExistingPendingPartsItem[];
}): Promise<ExtractResult> {
  const estimate = await getEstimateById(
    input.estimateId,
    input.scope.companyId ?? undefined,
    input.scope.shopId ?? undefined
  );

  const raw = estimate as Record<string, unknown>;
  const hasQuote = raw.partsTechQoute != null && typeof raw.partsTechQoute === "object";

  console.warn(
    "[PartsTech-extract] hasQuote:", hasQuote,
    "| partsTechPoNumber:", parseString(raw.partsTechPoNumber) ?? "(none)",
    "| oldPartsTechQoutes:", Array.isArray(raw.oldPartsTechQoutes) ? (raw.oldPartsTechQoutes as unknown[]).length : 0,
  );

  const existingKeys = new Set<string>();

  for (const draft of input.drafts) {
    for (const staged of draft.stagedCatalogItems ?? []) {
      for (const key of buildDedupeKeys({
        itemSourceId: staged.itemSourceId,
        poNumber: staged.poNumber,
        orderItemId: staged.orderItemId,
      })) {
        existingKeys.add(key);
      }
    }
  }

  for (const pending of input.pendingItems ?? []) {
    for (const key of buildDedupeKeys(pending)) {
      existingKeys.add(key);
    }
  }

  const pending: PartsTechPendingItem[] = [];

  // Source 1 (primary): active partsTechQoute — populated immediately on cart submit
  extractPartsFromActiveQuote(raw, existingKeys, pending);

  // Source 2 (fallback): oldPartsTechQoutes — historical placed orders
  const oldQuotes = raw.oldPartsTechQoutes;
  if (Array.isArray(oldQuotes) && oldQuotes.length > 0) {
    extractPartsFromOldQuoteEntries(oldQuotes as PartsTechQuoteEntry[], existingKeys, pending);
  }

  // Source 3 (fallback): services[].items[] with itemSource === "partstech"
  for (const service of estimate.services ?? []) {
    const items = Array.isArray(service.items) ? (service.items as Record<string, unknown>[]) : [];
    for (const item of items) {
      if (parseString(item.itemSource)?.toLowerCase() !== "partstech") continue;

      const itemSourceId = parseString(item.itemSourceId);
      const poNumber = parseString(item.poNumber);
      const dedupeKeys = buildDedupeKeys({ itemSourceId, poNumber });
      if (dedupeKeys.some((key) => existingKeys.has(key))) continue;

      const title = parseString(item.title) ?? "PartsTech Part";
      const supplierRecord = item.supplier;
      const supplierName =
        supplierRecord != null && typeof supplierRecord === "object" && "name" in supplierRecord
          ? parseString((supplierRecord as { name?: unknown }).name)
          : undefined;

      pending.push({
        key: `${itemSourceId ?? poNumber ?? title}:${pending.length.toString()}`,
        title,
        subtitle: [supplierName, poNumber].filter(Boolean).join(" • ") || parseString(item.description),
        quantity: parseNumber(item.count ?? item.quantity, 1),
        unitPrice: parseNumber(item.price, 0),
        supplierName,
        poNumber,
        itemSourceId,
        imgUrl: parseString(item.imgUrl),
        lineCartId: parseString(item.lineCartId),
        storeId: parseString(item.storeId),
        orderItemId: parseString(item.orderItemId),
      });
      for (const key of dedupeKeys) existingKeys.add(key);
    }
  }

  console.warn("[PartsTech-extract] pending items found:", pending.length);
  return { items: pending, hasQuote };
}
