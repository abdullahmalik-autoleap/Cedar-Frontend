"use client"; // Client: manages item-level state for conditions, notes, attachments

import { Camera, Video, ImageIcon, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { AppButton } from "@/shared/components/ui/app-button";
import { AppHeader } from "@/shared/components/ui/app-header";
import { AppSelectionChip } from "@/shared/components/ui/app-selection-chip";
import { useDebouncedAutosave } from "@/shared/hooks/use-debounced-autosave";
import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import { useInspection } from "../hooks/use-inspection";
import { useInspectionMutation } from "../hooks/use-inspection-mutation";
import { useMagicNotes } from "../../jobs/hooks/use-magic-notes";
import type {
  InspectionColor,
  InspectionCondition,
  InspectionDetail,
  InspectionItem,
} from "../types";
import { InspectionColor as IC } from "../types";

import { InspectionAutosaveStatus } from "./inspection-autosave-status";

// ── Types ────────────────────────────────────────────

interface InspectionItemDetailProps {
  estimateId: string;
  inspectionId: string;
  categoryIndex: number;
  itemIndex: number;
  initialColor?: number;
}

// ── Component ────────────────────────────────────────

export const InspectionItemDetail = ({
  estimateId,
  inspectionId,
  categoryIndex,
  itemIndex,
  initialColor,
}: InspectionItemDetailProps) => {
  const t = useTranslations("techInspection");
  const router = useRouter();
  const { data: serverData, isLoading, isError } = useInspection(inspectionId, estimateId);
  const saveMutation = useInspectionMutation(inspectionId, estimateId);
  const magicNotesMutation = useMagicNotes();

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
        },
        {
          color: IC.CAUTION,
          label: t("segmentWarning"),
          activeBg: "bg-amber-50",
          activeBorder: "border-amber-600",
          activeText: "text-amber-600",
          radius: "",
        },
        {
          color: IC.IMMEDIATE,
          label: t("segmentFault"),
          activeBg: "bg-red-50",
          activeBorder: "border-red-700",
          activeText: "text-red-700",
          radius: "rounded-r-full",
        },
      ] as const,
    [t]
  );

  const [localData, setLocalData] = useState<InspectionDetail | null>(null);
  const isDirtyRef = useRef(false);
  const hasAppliedInitialColor = useRef(false);

  useEffect(() => {
    if (serverData && !isDirtyRef.current) {
      const clone = structuredClone(serverData);
      if (initialColor !== undefined && !hasAppliedInitialColor.current) {
        const target = clone.category[categoryIndex]?.inspectionItems[itemIndex];
        if (target) {
          target.colorIndex = initialColor as InspectionColor;
          hasAppliedInitialColor.current = true;
          isDirtyRef.current = true;
        }
      }
      setLocalData(clone);
    }
  }, [serverData, initialColor, categoryIndex, itemIndex]);

  const item: InspectionItem | undefined =
    localData?.category[categoryIndex]?.inspectionItems[itemIndex];

  const apiCannedNotes: string[] = [];

  const updateItem = useCallback(
    (patch: Partial<InspectionItem>) => {
      isDirtyRef.current = true;
      setLocalData((prev) => {
        if (!prev) return prev;
        const next = structuredClone(prev);
        const target = next.category[categoryIndex]?.inspectionItems[itemIndex];
        if (!target) return prev;
        Object.assign(target, patch);
        return next;
      });
    },
    [categoryIndex, itemIndex]
  );

  const handleColorChange = useCallback(
    (color: InspectionColor) => {
      if (!item) return;
      updateItem({ colorIndex: item.colorIndex === color ? IC.NOT_INSPECTED : color });
    },
    [item, updateItem]
  );

  const handleConditionToggle = useCallback(
    (conditionId: string) => {
      isDirtyRef.current = true;
      setLocalData((prev) => {
        if (!prev) return prev;
        const next = structuredClone(prev);
        const target = next.category[categoryIndex]?.inspectionItems[itemIndex];
        if (!target) return prev;
        const cond = target.conditions.find((c: InspectionCondition) => c._id === conditionId);
        if (cond) cond.isSelected = !cond.isSelected;
        return next;
      });
    },
    [categoryIndex, itemIndex]
  );

  const handleNotesChange = useCallback(
    (notes: string) => updateItem({ notes }),
    [updateItem]
  );

  const appendToNotes = useCallback(
    (text: string) => {
      if (!item) return;
      const current = item.notes ? item.notes + "\n" : "";
      handleNotesChange(current + text);
    },
    [item, handleNotesChange]
  );

  const autosaveFn = useCallback(
    async (payload: InspectionDetail) => {
      const body = structuredClone(payload);
      if (body.inspectionStatus === "todo" || !body.inspectionStatus) {
        body.inspectionStatus = "todo";
      }
      await saveMutation.mutateAsync(body);
    },
    [saveMutation]
  );

  const { autosaveStatus, flush } = useDebouncedAutosave({
    value: localData as InspectionDetail,
    save: autosaveFn,
    isPaused: localData === null,
  });

  const handleBack = useCallback(async () => {
    await flush();
    router.back();
  }, [flush, router]);

  // ── Loading / Error ──────────────────────────────────

  if (isError) {
    return (
      <div className="flex flex-col items-center gap-3 py-12">
        <p className="text-red-700 text-sm">{t("loadError")}</p>
        <AppButton text={t("goBack")} onPress={() => router.back()} buttonType="outlined" />
      </div>
    );
  }

  if (isLoading || !item) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-teal-700" />
      </div>
    );
  }

  const selectedConditions = (item.conditions ?? []).filter((c) => c.isSelected);
  const conditionCannedNotes = selectedConditions.flatMap((c) => c.cannedNotes ?? []).filter(Boolean);
  const allCannedNotes = [
    ...conditionCannedNotes,
    ...(apiCannedNotes ?? []),
  ];
  const hasMeasurements = (item.measurementSection ?? []).length > 0;

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <AppHeader
        title={item.title}
        onBack={handleBack}
        rightIcon={<InspectionAutosaveStatus status={autosaveStatus} />}
      />

      <div className="flex-1 overflow-y-auto px-4 pt-6 pb-8">
        {/* Section: Condition */}
        <SectionLabel>{t("itemCondition")}</SectionLabel>

        {/* 3-way segmented control */}
        <div className="mb-3 flex h-[50px]">
          {segments.map((seg) => {
            const isActive = item.colorIndex === seg.color;
            return (
              <button
                key={seg.color}
                type="button"
                onClick={() => handleColorChange(seg.color)}
                className={cn(
                  "flex flex-1 items-center justify-center border transition-colors",
                  textStyle.label,
                  seg.radius,
                  isActive
                    ? cn(seg.activeBg, seg.activeBorder, seg.activeText)
                    : "border-slate-300 text-slate-400"
                )}
              >
                {seg.label}
              </button>
            );
          })}
        </div>

        {/* Condition chips */}
        {(item.conditions ?? []).length > 0 && (
          <div className="mb-6 flex flex-wrap gap-2">
            {(item.conditions ?? []).map((cond, ci) => (
              <AppSelectionChip
                key={`${cond._id}-${ci}`}
                label={cond.name}
                selected={cond.isSelected}
                onTap={() => handleConditionToggle(cond._id)}
              />
            ))}
          </div>
        )}

        {/* Measurements */}
        {hasMeasurements && (
          <MeasurementsSection
            title={t("measurements")}
            measurementSection={item.measurementSection}
            existingMeasurements={item.measurement}
          />
        )}

        {/* Attachments */}
        <SectionLabel>{t("attachments")}</SectionLabel>
        <div className="mb-4 flex gap-3">
          <AttachmentButton icon={Camera} label={t("camera")} />
          <AttachmentButton icon={Video} label={t("video")} />
          <AttachmentButton icon={ImageIcon} label={t("gallery")} />
        </div>

        {(item.attachments ?? []).length > 0 && (
          <div className="mb-6 flex flex-wrap gap-2">
            {(item.attachments ?? []).map((att, idx) => (
              <div
                key={`att-${idx}`}
                className="h-20 w-20 overflow-hidden rounded-xl border border-slate-200"
              >
                <img
                  src={att.url}
                  alt={att.name ?? t("attachmentAlt", { index: idx + 1 })}
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        )}

        {/* Notes */}
        <SectionLabel>{t("notes")}</SectionLabel>
        <textarea
          value={item.notes}
          onChange={(e) => handleNotesChange(e.target.value)}
          placeholder={t("addNotes")}
          rows={4}
          className={cn(
            textStyle.bodyMedium,
            "mb-6 w-full rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-2 focus:border-teal-700 focus:outline-none"
          )}
        />

        {/* Generate Magic Notes */}
        <div className="mb-6">
          <AppButton
            text={magicNotesMutation.isPending ? t("saving") : t("generateMagicNotes")}
            onPress={
              item.colorIndex === IC.NOT_INSPECTED || magicNotesMutation.isPending
                ? undefined
                : async () => {
                    const condNames = selectedConditions.map((c) => c.name);
                    const existingCanned = selectedConditions
                      .flatMap((c) => c.cannedNotes)
                      .filter(Boolean);
                    try {
                      const note = await magicNotesMutation.mutateAsync({
                        itemName: item.title,
                        color: item.colorIndex,
                        conditions: condNames,
                        existingCannedNotes: existingCanned,
                      });
                      appendToNotes(note);
                    } catch {
                      // error is available via magicNotesMutation.error
                    }
                  }
            }
            buttonType="ghost"
            leftIcon={
              magicNotesMutation.isPending ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-teal-700" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )
            }
            expand
          />
        </div>
        {magicNotesMutation.isError && (
          <p className={cn(textStyle.caption, "mb-4 text-center text-red-700")}>
            {magicNotesMutation.error?.message}
          </p>
        )}

        {/* Canned notes from selected conditions + API */}
        {allCannedNotes.length > 0 && (
          <>
            <SectionLabel>{t("suggestedNotes")}</SectionLabel>
            <div className="mb-6 space-y-3">
              {allCannedNotes.map((note, idx) => (
                <button
                  key={`cn-${idx}`}
                  type="button"
                  onClick={() => appendToNotes(note)}
                  className={cn(
                    textStyle.bodyMedium,
                    "w-full rounded-lg border border-blue-700 bg-blue-50 px-4 py-3 text-left text-slate-900 transition-colors hover:brightness-95"
                  )}
                >
                  {note}
                </button>
              ))}
            </div>
          </>
        )}

        {/* Done button */}
        <AppButton text={t("done")} onPress={handleBack} expand />
      </div>
    </div>
  );
};

// ── Internal helpers ────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className={cn(textStyle.label, "mb-2 text-slate-500")}>{children}</p>
  );
}

function AttachmentButton({
  icon: Icon,
  label,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <button
      type="button"
      className="flex flex-1 flex-col items-center justify-center rounded-lg border border-slate-200 py-5 text-slate-400 transition-colors hover:bg-slate-50"
      aria-label={label}
    >
      <Icon className="mb-1 h-6 w-6" />
      <span className={cn(textStyle.captionMedium, "text-slate-500")}>{label}</span>
    </button>
  );
}

function MeasurementsSection({
  title,
  measurementSection,
  existingMeasurements,
}: {
  title: string;
  measurementSection: InspectionItem["measurementSection"];
  existingMeasurements: InspectionItem["measurement"];
}) {
  return (
    <div className="mb-6">
      <p className={cn(textStyle.label, "mb-2 text-slate-500")}>{title}</p>
      <div className="space-y-3">
        {measurementSection.map((ms, idx) => {
          const existing = existingMeasurements.find((m) => m.name === ms.name);
          return (
            <div key={`ms-${idx}`} className="flex items-center gap-2">
              <div className="flex-1">
                <input
                  type="number"
                  inputMode="numeric"
                  placeholder={ms.name}
                  defaultValue={existing?.value ?? ""}
                  className={cn(
                    textStyle.bodyMedium,
                    "w-full rounded-full border border-slate-200 px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
                  )}
                />
              </div>
              <div className="flex gap-1">
                {(ms.notes ?? []).map((note, ni) => (
                  <AppSelectionChip
                    key={`${note._id}-${ni}`}
                    label={note.text}
                    selected={existing?.unit === note.text}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
