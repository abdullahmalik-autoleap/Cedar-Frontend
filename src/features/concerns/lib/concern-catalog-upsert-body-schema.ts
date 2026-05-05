import { z } from "zod";

import { CONCERN_LINKED_ITEM_TYPE_VALUES } from "@/shared/lib/concern-linked-item-types";
import { CONCERN_TYPE_VALUES } from "@/shared/lib/concern-types";

const linkedItemTypeSchema = z.enum(CONCERN_LINKED_ITEM_TYPE_VALUES);

export const concernLinkedItemUpsertSchema = z.object({
  itemType: linkedItemTypeSchema,
  itemId: z.string().trim().min(1),
  position: z.number().int().min(0).optional(),
});

export const concernCatalogUpsertBodySchema = z.object({
  name: z.string().trim().min(1).max(200),
  nameFR: z.string().max(200).optional(),
  description: z.string().max(2000).optional(),
  descriptionFR: z.string().max(2000).optional(),
  concernType: z.enum(CONCERN_TYPE_VALUES),
  scope: z.enum(["company", "shop"]),
  linkedItems: z.array(concernLinkedItemUpsertSchema).optional(),
  cannedServiceIds: z.array(z.string().trim().min(1)).optional(),
});

export type ConcernCatalogUpsertBody = z.infer<typeof concernCatalogUpsertBodySchema>;
