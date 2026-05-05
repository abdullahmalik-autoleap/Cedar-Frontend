import {
  Circle,
  CircleAlert,
  ClipboardList,
  Cog,
  FileText,
  Layers,
  Package,
  Percent,
  Search,
  Wrench,
  type LucideIcon,
} from "lucide-react";

import type { ConcernCatalogSuggestionKind } from "./concern-catalog-suggestion-types";
import type { ConcernStagedCatalogItem } from "./repair-order-concern-draft";

export type RepairOrderCatalogKind = ConcernCatalogSuggestionKind | ConcernStagedCatalogItem["catalogKind"];

/**
 * Kind used for rail-matching pill tokens (icon + tinted border/bg) on staged RO rows.
 * Discount RO lines store `catalogKind: "other"` + `lineItemType: "discount"`; treat as `discount` for visuals.
 */
export function getCatalogKindForStagedLinePill(
  staged: Pick<ConcernStagedCatalogItem, "catalogKind" | "lineItemType">
): RepairOrderCatalogKind {
  if (staged.catalogKind === "other" && staged.lineItemType === "discount") {
    return "discount";
  }
  return staged.catalogKind;
}

export const CONCERN_ICON: LucideIcon = CircleAlert;
export const SERVICE_ICON: LucideIcon = Wrench;

export function getCatalogKindIcon(kind: RepairOrderCatalogKind): LucideIcon {
  switch (kind) {
    case "service":
      return Wrench;
    case "partLookup":
      return Search;
    case "part":
      return Package;
    case "tire":
      return Circle;
    case "discount":
      return Percent;
    case "bundle":
      return Layers;
    case "labor":
      return Cog;
    case "inspection":
      return ClipboardList;
    case "other":
    default:
      return FileText;
  }
}

/**
 * Neutral chip styling for staged lines + suggestion rail. Kind is communicated by icon + label,
 * not loud pastel fills (see design: slate/teal-first shop UI).
 */
const CATALOG_KIND_CHIP =
  "border border-slate-400/85 bg-gradient-to-b from-slate-100 to-slate-200/85 text-slate-900 shadow-xs dark:border-[#475569] dark:from-[#1e293b] dark:to-[#1a2234] dark:text-slate-100 dark:shadow-none";

/** Returns Tailwind classes for the icon dot background/border/text per catalog kind. */
export function getCatalogKindColors(_kind: RepairOrderCatalogKind): string {
  return CATALOG_KIND_CHIP;
}
