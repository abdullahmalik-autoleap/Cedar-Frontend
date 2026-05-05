"use client";

import { useCallback, useState } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, X } from "lucide-react";
import { createPortal } from "react-dom";

import type { ConcernLinkedItem } from "@/features/concerns/types";
import type { ConcernLinkedItemType } from "@/shared/lib/concern-linked-item-types";

import { chipRefForLinkedItem } from "@/features/concerns/lib/concern-linked-items-utils";

// ── Types ────────────────────────────────────────────
export interface LinkedItemMeta {
  title: string;
  subtitle?: string;
}

interface ConcernLinkedItemsChipRowProps {
  items: ConcernLinkedItem[];
  metaByRef: Map<string, LinkedItemMeta>;
  removeAriaLabel: string;
  onReorder: (next: ConcernLinkedItem[]) => void;
  onRemove: (item: ConcernLinkedItem) => void;
}

interface HoverCard {
  ref: string;
  itemType: ConcernLinkedItemType;
  itemId: string;
  meta: LinkedItemMeta;
  x: number;
  y: number;
}

// ── Item type config ──────────────────────────────────
const TYPE_CONFIG: Record<
  ConcernLinkedItemType,
  { label: string; badgeClass: string }
> = {
  service: {
    label: "Service",
    badgeClass:
      "bg-teal-50 text-teal-700 ring-teal-200 dark:bg-[rgba(14,113,105,0.15)] dark:text-teal-300 dark:ring-teal-700/30",
  },
  part: {
    label: "Part",
    badgeClass:
      "bg-blue-50 text-blue-700 ring-blue-200 dark:bg-[rgba(29,78,216,0.15)] dark:text-blue-300 dark:ring-blue-700/30",
  },
  labor: {
    label: "Labor",
    badgeClass:
      "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-[rgba(217,119,6,0.15)] dark:text-amber-300 dark:ring-amber-700/30",
  },
  tire: {
    label: "Tire",
    badgeClass:
      "bg-slate-100 text-slate-700 ring-slate-200 dark:bg-navy-700 dark:text-slate-300 dark:ring-navy-600",
  },
  partLookup: {
    label: "Part Lookup",
    badgeClass:
      "bg-violet-50 text-violet-700 ring-violet-200 dark:bg-[rgba(109,40,217,0.15)] dark:text-violet-300 dark:ring-violet-700/30",
  },
  discount: {
    label: "Discount",
    badgeClass:
      "bg-green-50 text-green-700 ring-green-200 dark:bg-[rgba(21,128,61,0.15)] dark:text-green-300 dark:ring-green-700/30",
  },
  bundle: {
    label: "Bundle",
    badgeClass:
      "bg-indigo-50 text-indigo-700 ring-indigo-200 dark:bg-[rgba(67,56,202,0.15)] dark:text-indigo-300 dark:ring-indigo-700/30",
  },
  inspection: {
    label: "Inspection",
    badgeClass:
      "bg-rose-50 text-rose-700 ring-rose-200 dark:bg-[rgba(185,28,28,0.15)] dark:text-rose-300 dark:ring-rose-700/30",
  },
  hazmatFee: {
    label: "Fee",
    badgeClass:
      "bg-orange-50 text-orange-700 ring-orange-200 dark:bg-[rgba(194,65,12,0.15)] dark:text-orange-300 dark:ring-orange-700/30",
  },
  tireStorageTemplate: {
    label: "Tire Storage",
    badgeClass:
      "bg-sky-50 text-sky-700 ring-sky-200 dark:bg-[rgba(3,105,161,0.15)] dark:text-sky-300 dark:ring-sky-700/30",
  },
};

function TypeBadge({ itemType }: { itemType: ConcernLinkedItemType }) {
  const cfg = TYPE_CONFIG[itemType] ?? TYPE_CONFIG.service;
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ring-inset ${cfg.badgeClass}`}
    >
      {cfg.label}
    </span>
  );
}

// ── Hover preview portal ──────────────────────────────
function HoverPreviewCard({ card }: { card: HoverCard }) {
  const cfg = TYPE_CONFIG[card.itemType] ?? TYPE_CONFIG.service;
  const idSuffix = card.itemId.slice(-10);

  // Keep card inside viewport
  const CARD_WIDTH = 260;
  const MARGIN = 12;
  const left = Math.min(card.x + MARGIN, window.innerWidth - CARD_WIDTH - MARGIN);
  const top = card.y - 8;

  return createPortal(
    <div
      role="tooltip"
      className="pointer-events-none fixed z-[9999] w-64 rounded-xl border border-slate-200 bg-white shadow-lg dark:border-navy-600 dark:bg-navy-800"
      style={{ left, top }}
    >
      <div className="p-3 space-y-1.5">
        <TypeBadge itemType={card.itemType} />
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
          {card.meta.title}
        </p>
        {card.meta.subtitle ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
            {card.meta.subtitle}
          </p>
        ) : null}
        <p className="font-mono text-[10px] text-slate-400 dark:text-slate-500">
          {cfg.label.toLowerCase()}:{idSuffix}
        </p>
      </div>
    </div>,
    document.body,
  );
}

// ── Sortable row ──────────────────────────────────────
interface SortableRowProps {
  item: ConcernLinkedItem;
  meta: LinkedItemMeta;
  removeAriaLabel: string;
  onRemove: () => void;
  onHover: (x: number, y: number) => void;
  onHoverEnd: () => void;
}

function SortableLinkedRow({
  item,
  meta,
  removeAriaLabel,
  onRemove,
  onHover,
  onHoverEnd,
}: SortableRowProps) {
  const ref = chipRefForLinkedItem(item);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: ref,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const title = meta.title;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group flex items-center gap-2 border-b border-slate-100 px-2 py-2 last:border-b-0 hover:bg-slate-50 dark:border-navy-700 dark:hover:bg-navy-700/50"
      onMouseEnter={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        onHover(rect.right, rect.top + rect.height / 2);
      }}
      onMouseLeave={onHoverEnd}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        className="shrink-0 cursor-grab touch-none rounded p-0.5 text-slate-400 hover:text-slate-600 active:cursor-grabbing dark:text-slate-500 dark:hover:text-slate-300"
        aria-label="Drag to reorder"
        tabIndex={-1}
      >
        <GripVertical className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden />
      </button>

      <TypeBadge itemType={item.itemType} />

      <span className="min-w-0 flex-1 truncate text-xs font-medium text-slate-800 dark:text-slate-200">
        {title}
      </span>

      <button
        type="button"
        onClick={onRemove}
        aria-label={removeAriaLabel}
        className="ml-1 shrink-0 rounded-full p-0.5 text-slate-400 opacity-0 transition-opacity hover:bg-slate-200 hover:text-slate-700 group-hover:opacity-100 dark:text-slate-500 dark:hover:bg-navy-600 dark:hover:text-slate-200"
      >
        <X className="h-3 w-3" strokeWidth={1.5} />
      </button>
    </div>
  );
}

// ── Component ────────────────────────────────────────
export const ConcernLinkedItemsChipRow = ({
  items,
  metaByRef,
  removeAriaLabel,
  onReorder,
  onRemove,
}: ConcernLinkedItemsChipRowProps) => {
  const [hoverCard, setHoverCard] = useState<HoverCard | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const ids = items.map((item) => chipRefForLinkedItem(item));

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = ids.indexOf(String(active.id));
    const newIndex = ids.indexOf(String(over.id));
    if (oldIndex < 0 || newIndex < 0) return;

    const next = [...items];
    const [moved] = next.splice(oldIndex, 1);
    if (!moved) return;
    next.splice(newIndex, 0, moved);
    onReorder(
      next.map((row, index) => ({ ...row, position: index })),
    );
  }

  const handleHover = useCallback(
    (item: ConcernLinkedItem, ref: string, x: number, y: number) => {
      const cached = metaByRef.get(ref);
      const meta = cached ?? { title: `${item.itemType}:${item.itemId.slice(-8)}` };
      setHoverCard({ ref, itemType: item.itemType, itemId: item.itemId, meta, x, y });
    },
    [metaByRef],
  );

  const handleHoverEnd = useCallback(() => setHoverCard(null), []);

  if (items.length === 0) return null;

  return (
    <>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={ids} strategy={verticalListSortingStrategy}>
          <div className="max-h-44 overflow-y-auto rounded-lg border border-slate-200 bg-white dark:border-navy-600 dark:bg-navy-900">
            {items.map((item) => {
              const ref = chipRefForLinkedItem(item);
              const cached = metaByRef.get(ref);
              const meta = cached ?? { title: `${item.itemType}:${item.itemId.slice(-8)}` };
              return (
                <SortableLinkedRow
                  key={ref}
                  item={item}
                  meta={meta}
                  removeAriaLabel={removeAriaLabel}
                  onRemove={() => onRemove(item)}
                  onHover={(x, y) => handleHover(item, ref, x, y)}
                  onHoverEnd={handleHoverEnd}
                />
              );
            })}
          </div>
        </SortableContext>
      </DndContext>

      {hoverCard ? <HoverPreviewCard card={hoverCard} /> : null}
    </>
  );
};
