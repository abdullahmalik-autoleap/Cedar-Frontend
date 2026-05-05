import type { ConcernLinkedItem } from "@/features/concerns/types";

export function chipRefForLinkedItem(item: ConcernLinkedItem): string {
  return `${item.itemType}:${item.itemId}`;
}
