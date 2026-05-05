"use client";

import { useMemo, useState, type MouseEvent } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ExternalLink, GripVertical, Tag } from "lucide-react";
import { useTranslations } from "next-intl";

import type { WorkboardEnhancedTag, WorkboardOrderCard } from "../types";

import type { WorkboardFilters } from "../types";
import { AGING_WARN_DAYS, AGING_DANGER_DAYS } from "../lib/constants";

import { WorkboardAddTagOverlay } from "./workboard-add-tag-overlay";
import { CardServiceProgress } from "./card-service-progress";
import { CardVehicleImage } from "./card-vehicle-image";

interface KanbanCardProps {
  card: WorkboardOrderCard;
  filters?: WorkboardFilters;
  structureTags: WorkboardEnhancedTag[];
}

function agingDays(workFlowDate: string): number {
  const then = new Date(workFlowDate);
  const now = new Date();
  return Math.max(0, Math.floor((now.getTime() - then.getTime()) / 86_400_000));
}

function agingBadgeClasses(days: number): string {
  if (days >= AGING_DANGER_DAYS)
    return "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300";
  if (days >= AGING_WARN_DAYS)
    return "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300";
  return "brand-neutral bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300";
}

export const KanbanCard = ({ card, filters, structureTags }: KanbanCardProps) => {
  const t = useTranslations("workBoard");
  const days = agingDays(card.workFlowDate);
  const [tagOverlayOpen, setTagOverlayOpen] = useState(false);
  const [tagAnchorRect, setTagAnchorRect] = useState<DOMRect | null>(null);
  const [tagOverlayKey, setTagOverlayKey] = useState(0);

  function openTagOverlay(e: MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    setTagAnchorRect(e.currentTarget.getBoundingClientRect());
    setTagOverlayKey((k) => k + 1);
    setTagOverlayOpen(true);
  }

  const tagColorById = useMemo(() => {
    const next = new Map<string, string>();
    for (const tag of structureTags) {
      if (!tag._id || !tag.color) continue;
      next.set(tag._id, tag.color);
    }
    return next;
  }, [structureTags]);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.orderId, data: { card } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group rounded-lg border border-slate-200 bg-white p-2.5 shadow-sm transition-shadow hover:shadow-md dark:border-[#243044] dark:bg-[#111827]"
    >
      {/* Header: code + priority + actions */}
      <div className="mb-1.5 flex items-center gap-1.5">
        <button
          className="cursor-grab touch-none text-slate-300 hover:text-slate-500 dark:text-slate-600 dark:hover:text-slate-400"
          aria-label={t("dragHandle")}
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-3.5 w-3.5" strokeWidth={1.5} />
        </button>

        {card.priority?.color && (
          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: card.priority.color }}
            title={card.priority.name}
          />
        )}

        <span className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
          {card.code}
        </span>

        {card.invCode && (
          <span className="font-mono text-xs text-slate-400 dark:text-slate-500">
            / {card.invCode}
          </span>
        )}

        <span className={`ml-auto rounded-full px-1.5 py-0.5 text-[10px] font-medium leading-none ${agingBadgeClasses(days)}`}>
          {days === 0 ? t("today") : t("daysAgo", { count: days })}
        </span>

        <button
          type="button"
          onClick={openTagOverlay}
          onPointerDown={(e) => e.stopPropagation()}
          className="text-slate-300 opacity-0 transition-opacity hover:text-teal-600 group-hover:opacity-100 dark:text-slate-600 dark:hover:text-teal-400"
          title={t("addTag")}
          aria-label={t("addTag")}
        >
          <Tag className="h-3.5 w-3.5" strokeWidth={1.5} />
        </button>

        <a
          href={`/work-board/${card.orderId}`}
          className="text-slate-300 opacity-0 transition-opacity hover:text-teal-600 group-hover:opacity-100 dark:text-slate-600 dark:hover:text-teal-400"
          title={t("openOrder")}
          onClick={(e) => e.stopPropagation()}
        >
          <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
        </a>
      </div>

      {/* Customer */}
      <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-200">
        {card.customer?.displayName || card.title}
      </p>

      {/* Vehicle */}
      <p className="mb-1.5 truncate text-xs text-slate-500 dark:text-slate-400">
        {card.vehicle?.name}
      </p>

      {/* Vehicle image */}
      <div className="mb-2">
        <CardVehicleImage
          imgUrl={card.vehicle?.imgUrl}
          vehicleName={card.vehicle?.name ?? ""}
        />
      </div>

      {/* Tags */}
      <div className="mb-1.5 flex flex-wrap items-center gap-1">
        {card.tags.slice(0, 3).map((tag) => (
          <span
            key={tag.tagId}
            className="rounded border bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-[#1A2234] dark:text-slate-400"
            style={
              tagColorById.get(tag.tagId)
                ? { borderColor: tagColorById.get(tag.tagId) }
                : undefined
            }
          >
            {tag.name}
          </span>
        ))}
        {card.tags.length > 3 && (
          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-400 dark:bg-[#1A2234] dark:text-slate-500">
            +{card.tags.length - 3}
          </span>
        )}
        <button
          type="button"
          onClick={openTagOverlay}
          onPointerDown={(e) => e.stopPropagation()}
          className="rounded border border-dashed border-slate-300 px-1 py-0.5 text-[10px] font-medium text-slate-500 hover:border-teal-400 hover:text-teal-700 dark:border-[#243044] dark:text-slate-400 dark:hover:border-teal-500 dark:hover:text-teal-300"
          aria-label={t("addTag")}
        >
          + {t("addTagShort")}
        </button>
      </div>

      {/* Service progress + total */}
      <WorkboardAddTagOverlay
        key={tagOverlayKey}
        open={tagOverlayOpen}
        anchorRect={tagAnchorRect}
        onClose={() => setTagOverlayOpen(false)}
        card={card}
        structureTags={structureTags}
        filters={filters}
      />

      <CardServiceProgress
        totalServices={card.totalServices}
        completedServices={card.completedServices}
        totalInspections={card.totalInspections}
        completedInspections={card.completedInspections}
        itemOrdered={card.itemOrdered}
        itemDelivered={card.itemDelivered}
        billableHours={card.billableHours}
        total={card.total}
      />
    </div>
  );
};
