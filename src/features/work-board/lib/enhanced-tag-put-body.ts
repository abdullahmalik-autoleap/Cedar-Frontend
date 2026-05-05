import type { CreateEnhancedTagBody, WorkboardEnhancedTag } from "../types";

import { WorkboardTagCategory } from "./create-workboard-tag-schema";

export type WorkboardEnhancedTagPutBody = CreateEnhancedTagBody & { isFavorite?: boolean };

function resolveTagCategory(tag: WorkboardEnhancedTag): (typeof WorkboardTagCategory)[keyof typeof WorkboardTagCategory] {
  const raw = (tag.tagCategory ?? tag.category ?? "").toLowerCase();
  if (raw === WorkboardTagCategory.SERVICE) return WorkboardTagCategory.SERVICE;
  return WorkboardTagCategory.CUSTOM;
}

/** Full document body for PUT /enhancedTags/:id (API rejects partial updates). */
export function workboardEnhancedTagToPutBody(
  tag: WorkboardEnhancedTag,
  overrides: Partial<WorkboardEnhancedTagPutBody> = {}
): WorkboardEnhancedTagPutBody {
  return {
    name: tag.name,
    type: "enhancedTag",
    color: tag.color ?? "#64748b",
    iconId: tag.iconId,
    tagCategory: resolveTagCategory(tag),
    icon: tag.icon,
    iconName: tag.iconName ?? tag.name,
    ...overrides,
  };
}
