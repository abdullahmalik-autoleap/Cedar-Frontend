import { DEFAULT_LIST_PAGE_SIZE } from "@/shared/lib/default-list-page-size";

import type { InventoryTabDef, InventoryTabId } from "@/features/inventory/types";

export const INVENTORY_PAGE_SIZE = DEFAULT_LIST_PAGE_SIZE;

export const INVENTORY_TAB_DEFS: InventoryTabDef[] = [
  { id: "partsStock", labelKey: "tabPartsStock" },
  { id: "tireStock", labelKey: "tabTireStock" },
  { id: "stockTransfers", labelKey: "tabStockTransfers" },
  { id: "locations", labelKey: "tabLocations" },
  { id: "returns", labelKey: "tabReturns" },
  { id: "cores", labelKey: "tabCores" },
  { id: "tireStorage", labelKey: "tabTireStorage" },
];

const TAB_IDS = new Set<InventoryTabId>(INVENTORY_TAB_DEFS.map((d) => d.id));

export function parseInventoryTab(
  raw: string | null | undefined
): InventoryTabId {
  if (raw && TAB_IDS.has(raw as InventoryTabId)) return raw as InventoryTabId;
  return "partsStock";
}

export const TRANSFER_STATUS_VARIANT = {
  draft: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  approved:
    "bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-400",
  delivered:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400",
  cancelled: "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400",
} as const;

export const TIRE_STORAGE_STATUS_VARIANT = {
  store: "bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-400",
  scheduledForReturn:
    "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400",
  returned:
    "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
} as const;
