import type {
  CatalogInspectionRow,
  CatalogServiceLineItem,
  CatalogServiceTotal,
} from "./mock-types";

export type ConcernCatalogSuggestionKind =
  | "service"
  | "partLookup"
  | "part"
  | "tire"
  | "labor"
  | "discount"
  | "bundle"
  | "inspection"
  | "other";

/** Stable id for drag payload + cache keys: `<kind>:<catalogId>`. */
export type ConcernCatalogSuggestionRef = `${ConcernCatalogSuggestionKind}:${string}`;

export interface ConcernCatalogSuggestion {
  ref: ConcernCatalogSuggestionRef;
  kind: ConcernCatalogSuggestionKind;
  catalogId: string;
  title: string;
  titleFr?: string;
  subtitle?: string;
  reason: string;
  confidence: number;
  serviceTotal?: CatalogServiceTotal;
  isChecked?: boolean;
  /** Populated for `kind === "service"` when catalog returns template line items. */
  serviceLineItems?: CatalogServiceLineItem[];
  /** Populated for `kind === "inspection"` when sourced from inspection search. */
  inspection?: CatalogInspectionRow;
  /** Populated for `kind === "partLookup"` from codeMaster/partLookItems. */
  partTerminologyID?: string;
  /** Catalog discount meta when `kind === "discount"` (linked canned discounts). */
  discountType?: "percentage" | "value";
  discountValue?: number;
}

export interface ConcernSuggestionGroups {
  services: ConcernCatalogSuggestion[];
  partLookups: ConcernCatalogSuggestion[];
  parts: ConcernCatalogSuggestion[];
  tires: ConcernCatalogSuggestion[];
  labor: ConcernCatalogSuggestion[];
  inspections: ConcernCatalogSuggestion[];
  discounts: ConcernCatalogSuggestion[];
  bundles: ConcernCatalogSuggestion[];
  /** Fees (hazmatFee), tire storage templates, and any future "other" catalog types. */
  others: ConcernCatalogSuggestion[];
}
