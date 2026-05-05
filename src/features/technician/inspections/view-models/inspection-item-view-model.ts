import type { InspectionCategory, InspectionItem } from "../types";

export interface InspectionItemViewModel {
  id: string;
  categoryId: string;
  label: string;
  notes: string;
  selectedConditionName: string | null;
  statusColor: number;
  isCompleted: boolean;
  requiresAttention: boolean;
}

export const toInspectionItemViewModel = (
  category: InspectionCategory,
  item: InspectionItem
): InspectionItemViewModel => {
  const colorIndex = item.colorIndex ?? -1;
  const isCompleted = colorIndex >= 0;
  const selectedConditionName =
    item.conditions.find((condition) => condition.isSelected)?.name ?? null;
  const requiresAttention = colorIndex === 1 || colorIndex === 2;

  return {
    id: item._id ?? item.itemId,
    categoryId: category._id ?? category.categoryId,
    label: item.title,
    notes: item.notes ?? "",
    selectedConditionName,
    statusColor: colorIndex,
    isCompleted,
    requiresAttention,
  };
};
