"use client"; // Client: renders inspection items within a category

import type { InspectionCategory as InspectionCategoryType, InspectionColor } from "../types";

import { InspectionItemRow } from "./inspection-item";

// ── Types ────────────────────────────────────────────

interface InspectionCategoryProps {
  category: InspectionCategoryType;
  categoryIndex: number;
  estimateId: string;
  inspectionId: string;
  onColorChange: (itemIdx: number, color: InspectionColor) => void;
  onNotesChange: (itemIdx: number, notes: string) => void;
  onConditionToggle: (itemIdx: number, conditionId: string) => void;
}

// ── Component ────────────────────────────────────────

export const InspectionCategorySection = ({
  category,
  categoryIndex,
  estimateId,
  inspectionId,
  onColorChange,
  onNotesChange,
  onConditionToggle,
}: InspectionCategoryProps) => {
  return (
    <div className="mb-8">
      {/* Category title */}
      <h3 className="mb-2 text-lg font-medium text-slate-900">
        {category.title}
      </h3>

      <div className="overflow-hidden rounded-lg border border-slate-200 shadow-sm">
        {category.inspectionItems.map((item, idx) => (
          <div key={`${item.itemId}-${idx}`}>
            {idx > 0 && <div className="border-t border-slate-200" />}
            <InspectionItemRow
              item={item}
              itemIndex={idx}
              categoryIndex={categoryIndex}
              estimateId={estimateId}
              inspectionId={inspectionId}
              onColorChange={(colorIndex) => onColorChange(idx, colorIndex)}
              onNotesChange={(notes) => onNotesChange(idx, notes)}
              onConditionToggle={(conditionId) => onConditionToggle(idx, conditionId)}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
