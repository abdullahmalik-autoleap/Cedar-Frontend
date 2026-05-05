import type { InspectionItemViewModel } from "../view-models/inspection-item-view-model";

export interface InspectionWorkflowState {
  totalItems: number;
  completedItems: number;
  requiresAttentionItems: number;
  completionRatio: number;
  isComplete: boolean;
}

export const toInspectionWorkflowState = (
  items: InspectionItemViewModel[]
): InspectionWorkflowState => {
  const totalItems = items.length;
  const completedItems = items.filter((item) => item.isCompleted).length;
  const requiresAttentionItems = items.filter((item) => item.requiresAttention).length;
  const completionRatio = totalItems === 0 ? 0 : completedItems / totalItems;

  return {
    totalItems,
    completedItems,
    requiresAttentionItems,
    completionRatio,
    isComplete: totalItems > 0 && completedItems === totalItems,
  };
};
