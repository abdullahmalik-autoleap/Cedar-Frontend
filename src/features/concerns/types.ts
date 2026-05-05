import type { ConcernLinkedItemType } from "@/shared/lib/concern-linked-item-types";
import type { ConcernType } from "@/shared/lib/concern-types";

export type ConcernScope = "company" | "shop";

export interface ConcernLinkedItem {
  itemType: ConcernLinkedItemType;
  itemId: string;
  position: number;
}

export interface ConcernCatalogRecord {
  id: string;
  name: string;
  nameFR: string;
  nameES?: string;
  description: string;
  descriptionFR: string;
  descriptionES?: string;
  concernType: ConcernType;
  scope: ConcernScope;
  linkedItems: ConcernLinkedItem[];
  sort_position?: number;
}

export type Concern = ConcernCatalogRecord;

export interface UpsertConcernCatalogRequest {
  name: string;
  nameFR?: string;
  nameES?: string;
  description?: string;
  descriptionFR?: string;
  descriptionES?: string;
  concernType: ConcernType;
  scope: ConcernScope;
  linkedItems: ConcernLinkedItem[];
}

export interface ConcernFormValues {
  name: string;
  nameFR: string;
  nameES?: string;
  description: string;
  descriptionFR: string;
  descriptionES?: string;
  concernType: ConcernType;
  scope: ConcernScope;
  linkedItems: ConcernLinkedItem[];
}
