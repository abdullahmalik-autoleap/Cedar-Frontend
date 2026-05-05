import type { ConcernLinkedItem } from "@/features/concerns/types";
import type { ConcernLinkedItemType } from "@/shared/lib/concern-linked-item-types";

export interface ConcernUpsertLinkedBodyShape {
  linkedItems?: Array<{ itemType: ConcernLinkedItemType; itemId: string; position?: number }>;
  cannedServiceIds?: string[];
}

function mapExplicitLinkedItems(
  linkedItems: Array<{ itemType: ConcernLinkedItemType; itemId: string; position?: number }>,
): ConcernLinkedItem[] {
  return linkedItems.map((row, index) => ({
    itemType: row.itemType,
    itemId: row.itemId.trim(),
    position: typeof row.position === "number" ? row.position : index,
  }));
}

/** POST — defaults to empty links when neither shape is sent. */
export function mergeLinkedItemsForConcernCreate(body: ConcernUpsertLinkedBodyShape): ConcernLinkedItem[] {
  if (body.linkedItems !== undefined) {
    return mapExplicitLinkedItems(body.linkedItems);
  }
  if (body.cannedServiceIds !== undefined) {
    return body.cannedServiceIds.map((id, index) => ({
      itemType: "service" as const,
      itemId: id.trim(),
      position: index,
    }));
  }
  return [];
}

/** PATCH — preserves existing links when neither field is present (partial catalog edits). */
export function mergeLinkedItemsForConcernUpdate(
  body: ConcernUpsertLinkedBodyShape,
  existing: ConcernLinkedItem[],
): ConcernLinkedItem[] {
  if (body.linkedItems !== undefined) {
    return mapExplicitLinkedItems(body.linkedItems);
  }
  if (body.cannedServiceIds !== undefined) {
    return body.cannedServiceIds.map((id, index) => ({
      itemType: "service" as const,
      itemId: id.trim(),
      position: index,
    }));
  }
  return existing;
}
