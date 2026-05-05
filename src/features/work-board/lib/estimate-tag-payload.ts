import type {
  EstimateDetailsTagPayload,
  WorkboardEnhancedTag,
  WorkboardOrderTag,
} from "../types";

export function enhancedTagToEstimatePayload(
  tag: WorkboardEnhancedTag
): EstimateDetailsTagPayload {
  return {
    _id: tag._id,
    name: tag.name,
    tagId: tag._id,
    iconId: tag.iconId,
    icon: tag.icon,
  };
}

export function orderTagToEstimatePayload(tag: WorkboardOrderTag): EstimateDetailsTagPayload {
  return {
    _id: tag._id ?? tag.tagId,
    name: tag.name,
    tagId: tag.tagId,
    iconId: tag.iconId,
    icon: tag.icon,
  };
}

export function mergeEstimateTagPayloads(
  existing: WorkboardOrderTag[],
  added: EstimateDetailsTagPayload
): EstimateDetailsTagPayload[] {
  const map = new Map<string, EstimateDetailsTagPayload>();
  for (const t of existing) {
    map.set(t.tagId, orderTagToEstimatePayload(t));
  }
  map.set(added.tagId, added);
  return [...map.values()];
}
