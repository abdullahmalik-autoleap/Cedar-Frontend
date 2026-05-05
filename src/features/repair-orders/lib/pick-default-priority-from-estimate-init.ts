import type { EstimateInitResponse } from "./mock-types";

export interface EstimatePriorityForDetailsPut {
  priorityId: string;
  name: string;
  color: string;
  order: number;
}

export function pickDefaultPriorityFromEstimateInit(init: EstimateInitResponse): EstimatePriorityForDetailsPut {
  const tags = init.priorityTags ?? [];
  const medium = tags.find((t) => t.type === "priority" && t.name === "Medium");
  const first = tags.find((t) => t.type === "priority");
  const p = medium ?? first;
  if (p?._id == null || typeof p._id !== "string") {
    throw new Error("Estimate init missing priority tags");
  }
  return {
    priorityId: p._id,
    name: p.name,
    color: p.color,
    order: p.order,
  };
}
