import type { CatalogServiceLineItem } from "./mock-types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Narrows catalog `items` from GET /services list/detail into displayable line rows.
 */
export function parseCatalogServiceLineItems(raw: unknown): CatalogServiceLineItem[] {
  if (!Array.isArray(raw) || raw.length === 0) return [];
  const out: CatalogServiceLineItem[] = [];
  for (const entry of raw) {
    if (!isRecord(entry)) continue;
    const itemIdRaw = entry.itemId ?? entry._id;
    const itemId = typeof itemIdRaw === "string" ? itemIdRaw : "";
    if (!itemId) continue;
    const title = typeof entry.title === "string" ? entry.title : "";
    const type = typeof entry.type === "string" ? entry.type : "";
    const price = typeof entry.price === "number" ? entry.price : undefined;
    const count = typeof entry.count === "number" ? entry.count : undefined;
    const subTotal =
      typeof entry.subTotal === "number"
        ? entry.subTotal
        : typeof entry.subtotal === "number"
          ? entry.subtotal
          : undefined;
    out.push({ itemId, title: title || itemId, type, price, count, subTotal });
  }
  return out;
}
