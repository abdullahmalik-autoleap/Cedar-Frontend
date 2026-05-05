import { DEFAULT_LIST_PAGE_SIZE } from "@/shared/lib/default-list-page-size";

import type { APTabDef, APTabId } from "@/features/accounts-payable/types";

export const AP_PAGE_SIZE = DEFAULT_LIST_PAGE_SIZE;

export const AP_TAB_DEFS: APTabDef[] = [
  { id: "purchaseOrders", labelKey: "tabPurchaseOrders" },
  { id: "suppliers", labelKey: "tabSuppliers" },
  { id: "reporting", labelKey: "tabReporting" },
];

const TAB_IDS = new Set<APTabId>(AP_TAB_DEFS.map((d) => d.id));

export function parseAPTab(raw: string | null | undefined): APTabId {
  if (raw && TAB_IDS.has(raw as APTabId)) return raw as APTabId;
  return "purchaseOrders";
}
