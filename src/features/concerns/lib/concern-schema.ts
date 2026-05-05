import { z } from "zod";

import type { Concern, ConcernFormValues, UpsertConcernCatalogRequest } from "@/features/concerns/types";
import { CONCERN_LINKED_ITEM_TYPE_VALUES } from "@/shared/lib/concern-linked-item-types";
import {
  CONCERN_TYPE_VALUES,
  DEFAULT_CONCERN_TYPE,
} from "@/shared/lib/concern-types";

const concernLinkedItemFormSchema = z.object({
  itemType: z.enum(CONCERN_LINKED_ITEM_TYPE_VALUES),
  itemId: z.string().trim().min(1),
  position: z.number().int().min(0),
});

export const concernSchema = z.object({
  name: z.string().trim().min(1).max(200),
  nameFR: z.string().max(200).optional(),
  nameES: z.string().max(200).optional(),
  description: z.string().max(2000).optional(),
  descriptionFR: z.string().max(2000).optional(),
  descriptionES: z.string().max(2000).optional(),
  concernType: z.enum(CONCERN_TYPE_VALUES),
  scope: z.enum(["company", "shop"]),
  linkedItems: z.array(concernLinkedItemFormSchema).default([]),
});

export type ConcernSchemaValues = z.infer<typeof concernSchema>;

export function getDefaultConcernFormValues(): ConcernFormValues {
  return {
    name: "",
    nameFR: "",
    nameES: "",
    description: "",
    descriptionFR: "",
    descriptionES: "",
    concernType: DEFAULT_CONCERN_TYPE,
    scope: "company",
    linkedItems: [],
  };
}

export function mapConcernToFormValues(concern: Concern): ConcernFormValues {
  return {
    name: concern.name,
    nameFR: concern.nameFR,
    nameES: concern.nameES,
    description: concern.description,
    descriptionFR: concern.descriptionFR,
    descriptionES: concern.descriptionES,
    concernType: concern.concernType,
    scope: concern.scope,
    linkedItems: [...concern.linkedItems].sort((a, b) => a.position - b.position),
  };
}

export function mapConcernSchemaToPayload(values: ConcernSchemaValues): UpsertConcernCatalogRequest {
  const linkedItems = (values.linkedItems ?? []).map((row, index) => ({
    itemType: row.itemType,
    itemId: row.itemId.trim(),
    position: index,
  }));

  return {
    name: values.name.trim(),
    nameFR: values.nameFR?.trim(),
    nameES: values.nameES?.trim(),
    description: values.description?.trim(),
    descriptionFR: values.descriptionFR?.trim(),
    descriptionES: values.descriptionES?.trim(),
    concernType: values.concernType,
    scope: values.scope,
    linkedItems,
  };
}
