"use client";

import type { ConcernCatalogSuggestion } from "../lib/concern-catalog-suggestion-types";

import { RepairOrderSuggestionCard } from "./repair-order-suggestion-card";

// ── Types ────────────────────────────────────────────
interface RepairOrderSuggestionSectionProps {
  title: string;
  suggestions: ConcernCatalogSuggestion[];
  kindLabel: string;
  dragHint: string;
  disableDrag: boolean;
  onClickAdd?: (suggestion: ConcernCatalogSuggestion) => void;
}

// ── Component ────────────────────────────────────────
export const RepairOrderSuggestionSection = ({
  title,
  suggestions,
  kindLabel,
  dragHint,
  disableDrag,
  onClickAdd,
}: RepairOrderSuggestionSectionProps) => {
  if (suggestions.length === 0) return null;

  return (
    <div className="space-y-2">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-400 dark:text-zinc-500">
        {title} ({suggestions.length})
      </p>
      <div className="flex flex-col gap-2">
        {suggestions.map((s) => (
          <RepairOrderSuggestionCard
            key={s.ref}
            suggestion={s}
            kindLabel={kindLabel}
            disabled={disableDrag}
            dragHint={dragHint}
            railHasSelection={false}
            isSelected={false}
            onToggleSelect={() => {}}
            onClickAdd={onClickAdd}
          />
        ))}
      </div>
    </div>
  );
};
