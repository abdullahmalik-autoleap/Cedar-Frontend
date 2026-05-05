import type {
  CatalogServiceLineItem,
  CatalogServiceTotal,
  ConcernatorSuggestion,
  PostOrderConcernBody,
} from "./mock-types";
import {
  DEFAULT_CONCERN_TYPE,
  coerceConcernType,
  type ConcernType,
} from "@/shared/lib/concern-types";

export const REPAIR_ORDER_CONCERN_CREATED_FROM = "RO" as const;

/** User-staged catalog row before/while syncing to AutoLeap on the concern. */
export interface ConcernStagedCatalogItem {
  clientLineId: string;
  /** Mongo line id from GET /concern after sync — used for PartsTech + stable PUT /concern rows. */
  serverLineId?: string;
  catalogKind: "service" | "partLookup" | "part" | "tire" | "labor" | "discount" | "bundle" | "inspection" | "other";
  /** Parent staged service clientLineId when nested under a service. */
  parentServiceId?: string;
  /** Local-only grouping service wrapper for orphan non-service line items. */
  isVirtualService?: boolean;
  /** Optional identifiers kept locally for PartsTech dedupe and reassignment. */
  itemSourceId?: string;
  poNumber?: string;
  supplierName?: string;
  imgUrl?: string;
  lineCartId?: string;
  storeId?: string;
  orderItemId?: string;
  catalogId: string;
  partTerminologyID?: string;
  title: string;
  titleFr?: string;
  code?: string;
  brand?: string;
  categoryId?: string;
  cost?: number;
  onHandQty?: number;
  /** Timestamp (ms) used for transient row highlight/pulse after dedupe increments. */
  pulseUntil?: number;
  lineItemType?: string;
  quantity?: number;
  unitPrice?: number;
  isTaxable?: boolean;
  discountType?: "percentage" | "value";
  discountValue?: number;
  subtitle?: string;
  reason?: string;
  serviceTotal?: CatalogServiceTotal;
  isChecked?: boolean;
  /** Template lines for a dropped catalog service (UI only; not all sent on concern PUT). */
  serviceLineItems?: CatalogServiceLineItem[];
  saveStatus: "pending" | "synced" | "error";
  errorMessage?: string;
}

export interface RepairOrderConcernDraft {
  id: string;
  catalogConcernId?: string;
  concernType: ConcernType;
  category: string;
  /** French title; used to fall back/forward when the user toggles locale mid-session. */
  categoryFr?: string;
  notes: string;
  /** French notes; used to fall back/forward when the user toggles locale mid-session. */
  notesFr?: string;
  /** Local-only state used when populating description asynchronously. */
  isDescriptionLoading?: boolean;
  nextSteps?: string;
  /** Set after POST /concern succeeds — required for attaching catalog lines. */
  serverConcernId?: string;
  usageBumped?: boolean;
  stagedCatalogDirty?: boolean;
  stagedCatalogItems?: ConcernStagedCatalogItem[];
}

export function createConcernDraftId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function repairOrderDraftsFromSuggestions(suggestions: ConcernatorSuggestion[]): RepairOrderConcernDraft[] {
  return suggestions.map((s) => ({
    id: createConcernDraftId(),
    concernType: coerceConcernType(s.type),
    category: s.category.trim(),
    notes: s.description.trim(),
    nextSteps: s.next_steps?.trim() || undefined,
  }));
}

export function mapDraftToPostOrderConcernBody(
  draft: RepairOrderConcernDraft,
  orderId: string,
  index: number
): PostOrderConcernBody {
  return {
    notes: draft.notes,
    services: [],
    isUpdated: true,
    index,
    concernType: draft.concernType ?? DEFAULT_CONCERN_TYPE,
    category: draft.category,
    concernNumber: index + 1,
    orderId,
    concernCreatedFrom: REPAIR_ORDER_CONCERN_CREATED_FROM,
  };
}
