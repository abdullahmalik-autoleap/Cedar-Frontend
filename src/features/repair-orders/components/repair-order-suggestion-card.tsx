"use client";

import { useRef } from "react";
import { useDraggable } from "@dnd-kit/core";
import { Check } from "lucide-react";

import type { ConcernCatalogSuggestion } from "../lib/concern-catalog-suggestion-types";
import { getCatalogKindColors, getCatalogKindIcon } from "../lib/repair-order-item-identity";

// ── Types ────────────────────────────────────────────
interface RepairOrderSuggestionCardProps {
  suggestion: ConcernCatalogSuggestion;
  kindLabel: string;
  disabled?: boolean;
  dragHint: string;
  /** When any rail row is selected, selection chrome stays visible on all catalog cards. */
  railHasSelection: boolean;
  isSelected: boolean;
  onToggleSelect: () => void;
  onClickAdd?: (suggestion: ConcernCatalogSuggestion) => void;
}

// ── Component ────────────────────────────────────────
export const RepairOrderSuggestionCard = ({
  suggestion,
  kindLabel,
  disabled = false,
  dragHint,
  railHasSelection,
  isSelected,
  onToggleSelect,
  onClickAdd,
}: RepairOrderSuggestionCardProps) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `suggest-${suggestion.ref}`,
    disabled,
    data: { suggestion },
  });

  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;
  const KindIcon = getCatalogKindIcon(suggestion.kind);
  const kindColors = getCatalogKindColors(suggestion.kind);

  const showSelectChrome = railHasSelection || isSelected;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group rounded-lg border border-slate-200 bg-white text-left shadow-sm transition-[border-color,box-shadow,background-color] dark:border-[#334155] dark:bg-[#0a0e1a] ${
        isSelected
          ? "border-teal-800/65 bg-slate-100 shadow-md ring-1 ring-teal-900/25 dark:bg-[rgba(14,113,105,0.12)] dark:ring-teal-800/40"
          : ""
      } ${
        isDragging
          ? "cursor-grabbing opacity-70 shadow-md"
          : "hover:border-slate-400 hover:shadow-md dark:hover:border-[#475569]"
      } ${disabled ? "pointer-events-none opacity-50" : ""}`}
    >
      <div className="relative p-2">
        {/* Top-right so pill/title stay flush with card padding (hidden checkbox no longer reserves a left column). */}
        <button
          type="button"
          role="checkbox"
          aria-checked={isSelected}
          aria-label={`Select ${suggestion.title}`}
          disabled={disabled}
          className={`absolute right-2 top-2 z-10 inline-flex h-4 w-4 items-center justify-center rounded-[4px] border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-800/45 focus-visible:ring-offset-1 dark:focus-visible:ring-offset-[#0a0e1a] ${
            showSelectChrome ? "opacity-100" : "pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100"
          } ${
            isSelected
              ? "border-teal-600 bg-teal-600 text-white dark:border-teal-500 dark:bg-teal-500"
              : "border-slate-300 bg-white dark:border-[#243044] dark:bg-[#1A2234]"
          } ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
          onPointerDown={(e) => {
            e.stopPropagation();
          }}
          onMouseDown={(e) => {
            e.stopPropagation();
          }}
          onClick={(e) => {
            e.stopPropagation();
            onToggleSelect();
          }}
        >
          {isSelected ? <Check className="h-3 w-3 stroke-[3]" /> : null}
        </button>
        <div
          className="min-w-0 cursor-grab active:cursor-grabbing pr-6"
          {...listeners}
          {...attributes}
          role="button"
          tabIndex={0}
          aria-label={`${dragHint}: ${suggestion.title}`}
          onPointerDown={(e) => {
            pointerDownPos.current = { x: e.clientX, y: e.clientY };
            listeners?.onPointerDown?.(e);
          }}
          onPointerUp={(e) => {
            if (!onClickAdd || !pointerDownPos.current) return;
            const dx = Math.abs(e.clientX - pointerDownPos.current.x);
            const dy = Math.abs(e.clientY - pointerDownPos.current.y);
            if (dx < 5 && dy < 5) {
              onClickAdd(suggestion);
            }
            pointerDownPos.current = null;
          }}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && onClickAdd) {
              e.preventDefault();
              onClickAdd(suggestion);
            }
          }}
        >
          <div className="flex min-w-0 items-center gap-1.5">
            <span
              aria-hidden
              className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-1.5 text-[10px] font-medium leading-5 ${kindColors}`}
            >
              <KindIcon className="h-2.5 w-2.5" strokeWidth={1.5} />
              {kindLabel}
            </span>
            <p className="min-w-0 flex-1 truncate text-left text-sm font-semibold text-slate-900 dark:text-slate-50">
              {suggestion.title}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
