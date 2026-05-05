"use client"; // Client: inline DOT# inputs with auto-save

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, LoaderCircle, Plus } from "lucide-react";
import { useTranslations } from "next-intl";

import type { DotNumberEntry } from "../../types";

// ── Types ────────────────────────────────────────────

interface DotNumberEditorProps {
  dotNumbers: DotNumberEntry[];
  tireCount: number;
  onSave: (dotNumbers: DotNumberEntry[]) => Promise<void> | void;
  isSaving: boolean;
  autoEdit?: boolean;
}

// ── Constants ────────────────────────────────────────

const TIRE_POSITIONS = ["FL", "FR", "RL", "RR", "S1"] as const;

const POSITION_COLORS: Record<string, string> = {
  FL: "bg-blue-50 text-blue-700",
  FR: "bg-teal-50 text-teal-700",
  RL: "bg-amber-50 text-amber-700",
  RR: "bg-green-50 text-green-700",
  S1: "bg-slate-50 text-slate-700",
};

// ── Helpers ──────────────────────────────────────────

function assignPositions(count: number, existing: DotNumberEntry[]): DotNumberEntry[] {
  const rows: DotNumberEntry[] = [];
  for (let i = 0; i < count; i++) {
    const prev = existing[i];
    rows.push({
      dotNumber: prev?.dotNumber ?? "",
      tirePosition: prev?.tirePosition || (TIRE_POSITIONS[i] ?? ""),
      _id: prev?._id,
      tooltip: prev?.tooltip ?? "",
      isInvalid: prev?.isInvalid ?? false,
    });
  }
  return rows;
}

// ── Component ────────────────────────────────────────

export const DotNumberEditor = ({
  dotNumbers,
  tireCount,
  onSave,
  isSaving,
  autoEdit = false,
}: DotNumberEditorProps) => {
  const t = useTranslations("techJobDetail");
  const filledDots = dotNumbers.filter((d) => d.dotNumber.trim() !== "");
  const rowCount = Math.max(tireCount, 1);

  const makeDraft = useCallback(
    () => assignPositions(rowCount, filledDots.length > 0 ? filledDots : dotNumbers),
    [rowCount, filledDots, dotNumbers]
  );

  const [draft, setDraft] = useState<DotNumberEntry[]>(() =>
    autoEdit ? makeDraft() : []
  );
  const [isEditing, setIsEditing] = useState(autoEdit);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (autoEdit && !isEditing) {
      const rows = makeDraft();
      setDraft(rows);
      setIsEditing(true);
      const firstEmptyIdx = rows.findIndex((r) => r.dotNumber.trim() === "");
      setTimeout(() => inputRefs.current[firstEmptyIdx >= 0 ? firstEmptyIdx : 0]?.focus(), 60);
    }
  }, [autoEdit, isEditing, makeDraft]);

  const isDirty = useCallback(() => {
    const cleaned = draft.filter((d) => d.dotNumber.trim() !== "");
    if (cleaned.length !== filledDots.length) return true;
    return cleaned.some(
      (d, i) =>
        d.dotNumber !== filledDots[i]?.dotNumber ||
        d.tirePosition !== filledDots[i]?.tirePosition
    );
  }, [draft, filledDots]);

  const handleSave = useCallback(async () => {
    if (!isDirty()) {
      setIsEditing(false);
      setDraft([]);
      return;
    }
    const cleaned = draft.filter((d) => d.dotNumber.trim() !== "");
    try {
      await onSave(
        cleaned.map((d) => ({
          ...d,
          tooltip: d.tooltip ?? "",
          isInvalid: d.isInvalid ?? false,
        }))
      );
    } finally {
      setIsEditing(false);
      setDraft([]);
    }
  }, [draft, isDirty, onSave]);

  const handleCancel = useCallback(() => {
    setIsEditing(false);
    setDraft([]);
  }, []);

  const handleChange = useCallback(
    (index: number, field: "dotNumber" | "tirePosition", value: string) => {
      setDraft((prev) =>
        prev.map((entry, i) =>
          i === index ? { ...entry, [field]: value } : entry
        )
      );
    },
    []
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent, index: number) => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      if (index < rowCount - 1) {
        inputRefs.current[index + 1]?.focus();
      } else {
        handleSave();
      }
    },
    [rowCount, handleSave]
  );

  const openEditor = useCallback(() => {
    const rows = makeDraft();
    setDraft(rows);
    setIsEditing(true);
    const firstEmptyIdx = rows.findIndex((r) => r.dotNumber.trim() === "");
    setTimeout(() => inputRefs.current[firstEmptyIdx >= 0 ? firstEmptyIdx : 0]?.focus(), 60);
  }, [makeDraft]);

  // ── Read-only (compact pill display) ───────────────

  if (!isEditing) {
    if (filledDots.length === 0) {
      return (
        <button
          type="button"
          onClick={openEditor}
          className="inline-flex items-center gap-1 text-[10px] font-medium text-teal-700 hover:brightness-90"
        >
          <Plus className="h-3 w-3" />
          {t("addDotNumber")}
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={openEditor}
        className="flex flex-wrap items-center gap-1 rounded px-1 py-0.5 transition-colors hover:bg-slate-50"
      >
        {filledDots.map((dot, i) => (
          <span
            key={dot._id ?? i}
            className={`inline-flex items-center gap-0.5 rounded-lg px-1.5 py-0.5 text-[10px] font-medium ${
              POSITION_COLORS[dot.tirePosition] ?? POSITION_COLORS["S1"]
            }`}
          >
            {dot.tirePosition && (
              <span className="font-bold">{dot.tirePosition}</span>
            )}
            {dot.dotNumber}
          </span>
        ))}
      </button>
    );
  }

  // ── Inline edit mode ───────────────────────────────

  return (
    <div className="space-y-1.5 rounded border border-teal-700 bg-teal-50 p-2">
      {draft.map((entry, index) => (
        <div key={index} className="flex items-center gap-1.5">
          <select
            value={entry.tirePosition}
            onChange={(e) =>
              handleChange(index, "tirePosition", e.target.value)
            }
            className="h-7 w-14 rounded border border-slate-200 bg-white px-1 text-xs focus:border-teal-700 focus:border-2 focus:outline-none"
            aria-label={t("tirePosition")}
          >
            {TIRE_POSITIONS.map((pos) => (
              <option key={pos} value={pos}>
                {pos}
              </option>
            ))}
            {entry.tirePosition && !TIRE_POSITIONS.includes(entry.tirePosition as typeof TIRE_POSITIONS[number]) && (
              <option value={entry.tirePosition}>{entry.tirePosition}</option>
            )}
          </select>
          <input
            ref={(el) => { inputRefs.current[index] = el; }}
            type="text"
            value={entry.dotNumber}
            onChange={(e) =>
              handleChange(index, "dotNumber", e.target.value)
            }
            placeholder={`DOT# ${index + 1}`}
            className="h-7 flex-1 rounded border border-slate-200 bg-white px-2 text-xs focus:border-teal-700 focus:border-2 focus:outline-none"
            aria-label={`DOT# ${index + 1}`}
            onKeyDown={(e) => handleKeyDown(e, index)}
          />
        </div>
      ))}

      <div className="flex items-center justify-end gap-1.5">
        <button
          type="button"
          onClick={handleCancel}
          className="rounded-full px-2 py-1 text-[10px] font-medium text-slate-700 hover:bg-slate-50"
        >
          {t("cancelDotEdit")}
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="inline-flex items-center gap-1 rounded-full bg-teal-700 px-2 py-1 text-[10px] font-medium text-white hover:brightness-90 disabled:opacity-50"
        >
          {isSaving ? (
            <LoaderCircle className="h-3 w-3 animate-spin" />
          ) : (
            <Check className="h-3 w-3" />
          )}
          {t("saveDotNumbers")}
        </button>
      </div>
    </div>
  );
};
