"use client";

import { useRef } from "react";
import { useDraggable } from "@dnd-kit/core";
import { ArrowRight } from "lucide-react";

import type { PartsTechPendingItem } from "../lib/extract-partstech-items-from-estimate";

interface PendingPartsTechPartCardProps {
  item: PartsTechPendingItem;
  dragId: string;
  disabled?: boolean;
  assignLabel: string;
  onAssign?: (item: PartsTechPendingItem) => void;
}

export const PendingPartsTechPartCard = ({
  item,
  dragId,
  disabled = false,
  assignLabel,
  onAssign,
}: PendingPartsTechPartCardProps) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: dragId,
    disabled,
    data: { item },
  });
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;
  const quantityLabel = `x${item.quantity.toString()}`;
  const priceLabel = `$${item.unitPrice.toFixed(2)}`;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-lg border border-slate-400/90 bg-white p-2 text-left shadow-sm transition-[border-color,box-shadow,background-color] dark:border-[#334155] dark:bg-[#111827]/85 ${
        isDragging
          ? "cursor-grabbing opacity-70 shadow-md"
          : "cursor-grab hover:border-slate-500 hover:shadow-md dark:hover:border-[#475569]"
      } ${disabled ? "pointer-events-none opacity-50" : ""}`}
      {...listeners}
      {...attributes}
      role="button"
      tabIndex={0}
      aria-label={`PartsTech: ${item.title}`}
      onPointerDown={(e) => {
        pointerDownPos.current = { x: e.clientX, y: e.clientY };
        listeners?.onPointerDown?.(e);
      }}
      onPointerUp={(e) => {
        if (!onAssign || !pointerDownPos.current) return;
        const dx = Math.abs(e.clientX - pointerDownPos.current.x);
        const dy = Math.abs(e.clientY - pointerDownPos.current.y);
        if (dx < 5 && dy < 5) {
          onAssign(item);
        }
        pointerDownPos.current = null;
      }}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && onAssign) {
          e.preventDefault();
          onAssign(item);
        }
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-50">{item.title}</p>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
            {[item.supplierName, quantityLabel, priceLabel].filter(Boolean).join(" • ")}
          </p>
          {item.poNumber ? (
            <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">PO {item.poNumber}</p>
          ) : null}
        </div>
        <span className="shrink-0 rounded-full border border-slate-400/85 bg-gradient-to-b from-slate-100 to-slate-200/85 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-900 shadow-xs dark:border-[#475569] dark:from-[#1e293b] dark:to-[#1a2234] dark:text-slate-100 dark:shadow-none">
          PartsTech
        </span>
      </div>
      <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-slate-700 dark:text-slate-300">
        <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        {assignLabel}
      </p>
    </div>
  );
};
