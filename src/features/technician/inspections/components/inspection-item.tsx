"use client"; // Client: 3-way segmented control + navigation to item detail

import { useMemo } from "react";
import { ImageIcon } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

import { AppInfoChip } from "@/shared/components/ui/app-info-chip";
import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import type { InspectionColor, InspectionItem as InspectionItemType } from "../types";
import { InspectionColor as IC } from "../types";

// ── Types ────────────────────────────────────────────

interface InspectionItemRowProps {
  item: InspectionItemType;
  itemIndex: number;
  categoryIndex: number;
  estimateId: string;
  inspectionId: string;
  onColorChange: (colorIndex: InspectionColor) => void;
  onNotesChange: (notes: string) => void;
  onConditionToggle: (conditionId: string) => void;
}

// ── Helpers ──────────────────────────────────────────

function notesTokens(colorIndex: InspectionColor) {
  switch (colorIndex) {
    case IC.GOOD:
      return "border-green-700 bg-green-50 text-green-700";
    case IC.CAUTION:
      return "border-amber-600 bg-amber-50 text-amber-600";
    case IC.IMMEDIATE:
      return "border-red-700 bg-red-50 text-red-700";
    default:
      return "border-slate-300 bg-slate-50 text-slate-500";
  }
}

// ── Component ────────────────────────────────────────

export const InspectionItemRow = ({
  item,
  itemIndex,
  categoryIndex,
  estimateId,
  inspectionId,
  onColorChange,
  onConditionToggle,
}: InspectionItemRowProps) => {
  const t = useTranslations("techInspection");
  const router = useRouter();
  const segments = useMemo(
    () =>
      [
        {
          color: IC.GOOD,
          label: t("segmentOk"),
          activeBg: "bg-green-50",
          activeBorder: "border-green-700",
          activeText: "text-green-700",
          radius: "rounded-l-full",
          navigateOnSelect: false,
        },
        {
          color: IC.CAUTION,
          label: t("segmentWarning"),
          activeBg: "bg-amber-50",
          activeBorder: "border-amber-600",
          activeText: "text-amber-600",
          radius: "",
          navigateOnSelect: true,
        },
        {
          color: IC.IMMEDIATE,
          label: t("segmentFault"),
          activeBg: "bg-red-50",
          activeBorder: "border-red-700",
          activeText: "text-red-700",
          radius: "rounded-r-full",
          navigateOnSelect: true,
        },
      ] as const,
    [t]
  );
  const hasAttachments = (item.attachments ?? []).length > 0;
  const detailHref = `/tech/jobs/${estimateId}/inspection/item?inspectionId=${inspectionId}&categoryIndex=${categoryIndex}&itemIndex=${itemIndex}`;

  const handleSegmentClick = (seg: (typeof segments)[number]) => {
    if (item.colorIndex === seg.color) {
      onColorChange(IC.NOT_INSPECTED);
    } else {
      onColorChange(seg.color);
      if (seg.navigateOnSelect) {
        router.push(`${detailHref}&color=${seg.color}`);
      }
    }
  };

  const chipType = item.colorIndex === IC.CAUTION ? "warning" : "error";

  return (
    <div className="px-4 py-4">
      {/* Title row */}
      <div className="mb-3 flex items-center gap-2">
        <Link
          href={detailHref}
          className={cn("min-w-0 flex-1 text-slate-900 hover:underline", textStyle.h4)}
        >
          {item.title}
        </Link>
        {hasAttachments && (
          <ImageIcon className="h-4 w-4 shrink-0 text-slate-400" />
        )}
      </div>

      {/* 3-way segmented control */}
      <div className="flex h-[50px]">
        {segments.map((seg) => {
          const isActive = item.colorIndex === seg.color;
          return (
            <button
              key={seg.color}
              type="button"
              onClick={() => handleSegmentClick(seg)}
              className={cn(
                "flex flex-1 items-center justify-center border transition-colors",
                  textStyle.label,
                  seg.radius,
                  isActive
                    ? cn(seg.activeBg, seg.activeBorder, seg.activeText)
                    : "border-slate-300 text-slate-500",
              )}
            >
              {seg.label}
            </button>
          );
        })}
      </div>

      {/* Selected conditions (chips) */}
      {item.colorIndex > 0 && (item.conditions ?? []).some((c) => c.isSelected) && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {item.conditions
            .filter((c) => c.isSelected)
            .map((cond, ci) => (
              <button
                key={`${cond._id}-${ci}`}
                type="button"
                onClick={() => onConditionToggle(cond._id)}
              >
                <AppInfoChip label={cond.name} type={chipType} showDot />
              </button>
            ))}
        </div>
      )}

      {/* Notes preview */}
      {item.notes && (
        <div
          className={cn(
            "mt-3 rounded-lg border px-4 py-2.5",
            textStyle.bodyMedium,
            notesTokens(item.colorIndex),
          )}
        >
          {item.notes}
        </div>
      )}
    </div>
  );
};

export { InspectionItemRow as InspectionItemCard };
