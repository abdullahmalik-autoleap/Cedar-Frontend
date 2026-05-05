"use client";

import { useRef } from "react";
import { useDraggable } from "@dnd-kit/core";
import { ArrowRight } from "lucide-react";

import { formatCurrency } from "@/shared/lib/format-currency";

import type { NapaRoPart } from "../types";

import { buildNapaPartDragId } from "../lib/napa-drag-id";

interface NapaPartCardLabels {
  cost: string;
  list: string;
  qty: string;
  atStore: string;
  assign: string;
}

interface NapaPartCardProps {
  part: NapaRoPart;
  locale: string;
  labels: NapaPartCardLabels;
  disableDrag?: boolean;
  onAssign?: (part: NapaRoPart) => void;
}

const PRESS_SLOP_PX = 5;

export const NapaPartCard = ({
  part,
  locale,
  labels,
  disableDrag = false,
  onAssign,
}: NapaPartCardProps) => {
  const dragId = buildNapaPartDragId(part.key);
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: dragId,
    disabled: disableDrag,
    data: { part },
  });
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  const baseClass =
    "flex flex-col gap-1 rounded-lg border border-slate-200 bg-white p-2.5 text-left shadow-xs transition-[border-color,box-shadow] dark:border-[#243044] dark:bg-[#111827]";
  const draggableClass = disableDrag
    ? "pointer-events-auto"
    : isDragging
      ? "cursor-grabbing opacity-70 shadow-md"
      : "cursor-grab hover:border-[#0E7169]/50 hover:shadow-sm dark:hover:border-[#0E7169]/40";

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`${baseClass} ${draggableClass}`}
      {...listeners}
      {...attributes}
      role="button"
      tabIndex={disableDrag ? -1 : 0}
      aria-label={`NAPA: ${part.title}`}
      onPointerDown={(e) => {
        pointerDownPos.current = { x: e.clientX, y: e.clientY };
        listeners?.onPointerDown?.(e);
      }}
      onPointerUp={(e) => {
        if (!onAssign || !pointerDownPos.current) return;
        const dx = Math.abs(e.clientX - pointerDownPos.current.x);
        const dy = Math.abs(e.clientY - pointerDownPos.current.y);
        if (dx < PRESS_SLOP_PX && dy < PRESS_SLOP_PX) {
          onAssign(part);
        }
        pointerDownPos.current = null;
      }}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && onAssign) {
          e.preventDefault();
          onAssign(part);
        }
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="line-clamp-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
          {part.title}
        </p>
        <span className="shrink-0 font-mono text-[10px] font-medium text-slate-500 dark:text-slate-400">
          {labels.qty} {part.quantity.toString()}
        </span>
      </div>
      <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
        {part.lineAbbreviation ? `${part.lineAbbreviation} · ` : ""}
        {part.partNumber}
      </p>
      <div className="mt-1 flex items-center justify-between gap-2 text-[11px]">
        <div className="flex flex-col">
          <span className="text-slate-500 dark:text-slate-400">{labels.cost}</span>
          <span className="font-mono font-medium text-slate-900 dark:text-slate-100">
            {formatCurrency(part.unitPrice, locale)}
          </span>
        </div>
        <div className="flex flex-col text-right">
          <span className="text-slate-500 dark:text-slate-400">{labels.list}</span>
          <span className="font-mono text-slate-700 dark:text-slate-300">
            {formatCurrency(part.listPrice, locale)}
          </span>
        </div>
      </div>
      {part.storeName ? (
        <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
          {labels.atStore} {part.storeName}
        </p>
      ) : null}
      {onAssign ? (
        <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#0E7169] dark:text-[#99F6E4]">
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden />
          {labels.assign}
        </p>
      ) : null}
    </div>
  );
};
