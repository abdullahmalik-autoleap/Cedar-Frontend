"use client";

import { useState, type MouseEvent } from "react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { Tag } from "lucide-react";
import { useTranslations } from "next-intl";

import type { WorkboardEnhancedTag, WorkboardOrderCard } from "../types";

import type { WorkboardFilters } from "../types";
import { AGING_WARN_DAYS, AGING_DANGER_DAYS } from "../lib/constants";

import { WorkboardAddTagOverlay } from "./workboard-add-tag-overlay";

// ── Types ────────────────────────────────────────────

interface VehicleTileProps {
  card: WorkboardOrderCard;
  color?: string;
  filters?: WorkboardFilters;
  structureTags: WorkboardEnhancedTag[];
}

// ── Tile size assignment ─────────────────────────────

type TileSpan = "span-1x1" | "span-2x1" | "span-1x2" | "span-2x2";

const SPAN_CLASSES: Record<TileSpan, string> = {
  "span-1x1": "",
  "span-2x1": "col-span-2",
  "span-1x2": "row-span-2",
  "span-2x2": "col-span-2 row-span-2",
};

function stableHash(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) {
    h = (h * 31 + id.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function pickSpan(orderId: string, hasImage: boolean): TileSpan {
  if (!hasImage) return "span-1x1";
  const h = stableHash(orderId) % 100;
  if (h < 20) return "span-2x2";
  if (h < 40) return "span-2x1";
  if (h < 55) return "span-1x2";
  return "span-1x1";
}

// ── Aging helpers ────────────────────────────────────

function agingDays(workFlowDate: string): number {
  const then = new Date(workFlowDate);
  const now = new Date();
  return Math.max(0, Math.floor((now.getTime() - then.getTime()) / 86_400_000));
}

function agingBadgeClasses(days: number): string {
  if (days >= AGING_DANGER_DAYS) return "bg-red-500/80 text-white";
  if (days >= AGING_WARN_DAYS) return "bg-amber-500/80 text-white";
  return "brand-neutral bg-teal-600/80 text-white";
}

// ── Component ────────────────────────────────────────

export const VehicleTile = ({ card, color, filters, structureTags }: VehicleTileProps) => {
  const t = useTranslations("workBoard");
  const hasImage = !!card.vehicle?.imgUrl;
  const span = pickSpan(card.orderId, hasImage);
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

  return (
    <motion.div
      layout
      layoutId={card.orderId}
      transition={{ type: "spring", stiffness: 80, damping: 20 }}
      className={`group relative overflow-hidden rounded-md shadow-sm transition-shadow duration-300 ${SPAN_CLASSES[span]} hover:z-10 hover:shadow-lg`}
    >
      <button
        type="button"
        onClick={openTagOverlay}
        className="absolute right-2 top-2 z-20 rounded-full bg-black/45 p-1.5 text-white opacity-0 shadow-md backdrop-blur-sm transition-opacity group-hover:opacity-100 hover:bg-black/60"
        aria-label={t("addTag")}
      >
        <Tag className="h-3.5 w-3.5" strokeWidth={1.5} />
      </button>
      <WorkboardAddTagOverlay
        key={tagOverlayKey}
        open={tagOverlayOpen}
        anchorRect={tagAnchorRect}
        onClose={() => setTagOverlayOpen(false)}
        card={card}
        structureTags={structureTags}
        filters={filters}
      />
      <Link
        href={`/work-board/${card.orderId}`}
        className="block h-full w-full"
      >
        {hasImage ? (
          <div className="relative h-full min-h-[160px] w-full">
            <Image
              src={card.vehicle!.imgUrl!}
              alt={card.vehicle?.name ?? ""}
              fill
              sizes="(max-width: 768px) 50vw, 240px"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              unoptimized
            />
          </div>
        ) : (
          <div
            className="h-full min-h-[160px] w-full transition-[filter] duration-300 group-hover:brightness-90"
            style={{ backgroundColor: color ?? "#6B7B8D" }}
          />
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/70 via-black/20 to-transparent p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          <div className="mb-1 flex items-center gap-1.5">
            {card.priority?.color && (
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-white/30"
                style={{ backgroundColor: card.priority.color }}
              />
            )}
            <span className="font-mono text-xs font-semibold text-white/90">
              {card.code}
            </span>
            <span
              className={`ml-auto rounded-full px-1.5 py-0.5 text-[10px] font-medium leading-none ${agingBadgeClasses(days)}`}
            >
              {days === 0 ? t("today") : t("daysAgo", { count: days })}
            </span>
          </div>
          <p className="truncate text-sm font-medium text-white">
            {card.vehicle?.name}
          </p>
          <p className="truncate text-xs text-white/70">
            {card.customer?.displayName || card.title}
          </p>
        </div>
      </Link>
    </motion.div>
  );
};
