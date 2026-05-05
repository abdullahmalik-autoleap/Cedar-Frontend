/** Values persisted in `concern_linked_items.item_type` (PostgreSQL check constraint must match). */
export const CONCERN_LINKED_ITEM_TYPE_VALUES = [
  "service",
  "part",
  "labor",
  "tire",
  "partLookup",
  "discount",
  "bundle",
  "inspection",
  "hazmatFee",
  "tireStorageTemplate",
] as const;

export type ConcernLinkedItemType = (typeof CONCERN_LINKED_ITEM_TYPE_VALUES)[number];

export function isConcernLinkedItemType(value: string): value is ConcernLinkedItemType {
  return (CONCERN_LINKED_ITEM_TYPE_VALUES as readonly string[]).includes(value);
}
