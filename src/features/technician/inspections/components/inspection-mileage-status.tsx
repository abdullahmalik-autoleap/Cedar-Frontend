"use client"; // Client: editable mileage input + status pill

import { Check, Pencil } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { useTranslations } from "next-intl";

import { AppInfoChip } from "@/shared/components/ui/app-info-chip";
import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import type { InspectionDetail } from "../types";

// ── Types ────────────────────────────────────────────

interface InspectionMileageStatusProps {
  inspection: InspectionDetail;
  mileage?: string;
  mileageUnit?: string;
  onMileageUpdate?: (mileage: string) => void;
  isSavingMileage?: boolean;
}

// ── Helpers ──────────────────────────────────────────

function statusChipType(status: string) {
  switch (status) {
    case "completed":
      return "simple" as const;
    case "inProgress":
    case "inprogress":
      return "info" as const;
    default:
      return "warning" as const;
  }
}

function statusLabel(status: string, t: (key: string) => string) {
  switch (status) {
    case "completed":
      return t("statusCompleted");
    case "inProgress":
    case "inprogress":
      return t("statusInProgress");
    default:
      return t("statusTodo");
  }
}

// ── Component ────────────────────────────────────────

export const InspectionMileageStatus = ({
  inspection,
  mileage,
  mileageUnit = "km",
  onMileageUpdate,
  isSavingMileage = false,
}: InspectionMileageStatusProps) => {
  const t = useTranslations("techInspection");
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(mileage ?? "");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleEdit = useCallback(() => {
    setDraft(mileage ?? "");
    setIsEditing(true);
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [mileage]);

  const handleSave = useCallback(() => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== mileage && onMileageUpdate) {
      onMileageUpdate(trimmed);
    }
    setIsEditing(false);
  }, [draft, mileage, onMileageUpdate]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleSave();
      } else if (e.key === "Escape") {
        setIsEditing(false);
      }
    },
    [handleSave]
  );

  return (
    <div className="mb-4 flex items-stretch rounded-lg border border-slate-200 bg-white shadow-sm">
      {/* Mileage */}
      <div className="flex flex-1 flex-col justify-center px-4 py-3">
        <span className={cn(textStyle.captionMedium, "text-slate-500")}>
          {t("mileage")}
        </span>
        <div className="mt-1 flex items-center gap-2">
          <AppInfoChip label={mileageUnit} type="info" />
          {isEditing ? (
            <div className="flex items-center gap-1.5">
              <input
                ref={inputRef}
                type="number"
                inputMode="numeric"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={handleKeyDown}
                onBlur={handleSave}
                className={cn(
                  "w-24 border-b-2 border-teal-700 bg-transparent outline-none",
                  textStyle.h4,
                  "text-slate-900",
                )}
                aria-label={t("mileage")}
              />
              <button
                type="button"
                onClick={handleSave}
                disabled={isSavingMileage}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-700 text-white disabled:opacity-50"
                aria-label={t("saveMileage")}
              >
                <Check className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleEdit}
              className={cn("flex items-center gap-1.5 text-slate-900", textStyle.h4)}
            >
              <span>{mileage || "—"}</span>
              <Pencil className="h-3.5 w-3.5 text-slate-400" />
            </button>
          )}
        </div>
      </div>

      {/* Divider */}
      <div className="w-px self-stretch bg-slate-200" />

      {/* Status */}
      <div className="flex flex-1 flex-col items-end justify-center px-4 py-3">
        <span className={cn(textStyle.captionMedium, "text-slate-500")}>
          {t("status")}
        </span>
        <div className="mt-1">
          <AppInfoChip
            label={statusLabel(inspection.status, t)}
            type={statusChipType(inspection.status)}
            showDot
          />
        </div>
      </div>
    </div>
  );
};
