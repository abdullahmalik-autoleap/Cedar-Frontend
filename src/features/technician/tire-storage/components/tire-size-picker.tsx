"use client"; // Client: interactive cascading tire size picker

import { ChevronDown, ChevronUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

import { AppInfoChip } from "@/shared/components/ui/app-info-chip";
import { AppInputField } from "@/shared/components/ui/app-input-field";
import { AppSelectionChip } from "@/shared/components/ui/app-selection-chip";
import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import {
  useTireSizeWidths,
  useTireSizeProfiles,
  useTireSizeRims,
  useVehicleTireSizes,
} from "../hooks/use-tire-size-options";

// ── Types ────────────────────────────────────────────

interface TireSizePickerProps {
  width: string;
  aspectRatio: string;
  rimDiameter: string;
  vehicleBaseId?: string;
  onWidthChange: (val: string) => void;
  onAspectRatioChange: (val: string) => void;
  onRimDiameterChange: (val: string) => void;
  /** Called after a recommended size is selected (auto-fills all three) */
  onRecommendedSelect?: (w: string, a: string, r: string) => void;
  /** Which step to auto-open initially */
  autoOpenStep?: "width" | "aspect" | "rim" | null;
}

type Step = "recommended" | "width" | "aspect" | "rim" | null;

// ── Component ────────────────────────────────────────

export const TireSizePicker = ({
  width,
  aspectRatio,
  rimDiameter,
  vehicleBaseId,
  onWidthChange,
  onAspectRatioChange,
  onRimDiameterChange,
  onRecommendedSelect,
  autoOpenStep,
}: TireSizePickerProps) => {
  const t = useTranslations("techTireStorage");
  const [openStep, setOpenStep] = useState<Step>(autoOpenStep ?? null);
  const [manualMode, setManualMode] = useState<Record<string, boolean>>({});
  const widthInputRef = useRef<HTMLInputElement>(null);
  const aspectInputRef = useRef<HTMLInputElement>(null);
  const rimInputRef = useRef<HTMLInputElement>(null);

  const { data: widthData } = useTireSizeWidths();
  const { data: profileData } = useTireSizeProfiles(
    width ? Number(width) : undefined
  );
  const { data: rimData } = useTireSizeRims(
    width ? Number(width) : undefined,
    aspectRatio ? Number(aspectRatio) : undefined
  );
  const { data: vehicleSizes } = useVehicleTireSizes(vehicleBaseId);

  const widths = widthData?.widths ?? [];
  const profiles = profileData?.profiles ?? [];
  const rims = rimData?.sizes ?? [];
  const recommendedSizes = vehicleSizes?.sizes ?? [];

  useEffect(() => {
    if (autoOpenStep && autoOpenStep !== openStep) {
      setOpenStep(autoOpenStep);
    }
  }, [autoOpenStep]);

  const handleRecommendedSelect = (size: { tireWidth: string; tireProfile: string; value: string }) => {
    onWidthChange(size.tireWidth);
    onAspectRatioChange(size.tireProfile);
    onRimDiameterChange(size.value);
    onRecommendedSelect?.(size.tireWidth, size.tireProfile, size.value);
    setOpenStep(null);
  };

  const handleWidthSelect = (w: number) => {
    onWidthChange(String(w));
    setOpenStep("aspect");
  };

  const handleAspectSelect = (a: number) => {
    onAspectRatioChange(String(a));
    setOpenStep("rim");
  };

  const handleRimSelect = (r: number) => {
    onRimDiameterChange(String(r));
    setOpenStep(null);
  };

  const toggleStep = (step: Step) => {
    setOpenStep((prev) => (prev === step ? null : step));
  };

  return (
    <div className="space-y-2">
      {/* Recommended sizes */}
      {recommendedSizes.length > 0 && (
        <PickerSection
          label={t("recommendedSizes")}
          value={width && aspectRatio && rimDiameter ? `${width}/${aspectRatio}R${rimDiameter}` : ""}
          isOpen={openStep === "recommended"}
          onToggle={() => toggleStep("recommended")}
        >
          <div className="flex flex-wrap gap-2 p-3">
            {recommendedSizes.map((size) => (
              <AppSelectionChip
                key={size.value}
                label={size.label || size.tireSize}
                selected={false}
                onTap={() => handleRecommendedSelect(size)}
              />
            ))}
          </div>
        </PickerSection>
      )}

      {/* Width */}
      <PickerSection
        label={t("width")}
        value={width}
        isOpen={openStep === "width"}
        onToggle={() => toggleStep("width")}
      >
        {manualMode.width ? (
          <div className="p-3">
            <AppInputField
              inputRef={widthInputRef}
              type="number"
              inputMode="numeric"
              value={width}
              onChange={onWidthChange}
              onSubmit={() => { if (width) setOpenStep("aspect"); }}
              placeholder={t("selectWidth")}
              autoFocus
            />
          </div>
        ) : (
          <>
            <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto p-3">
              {widths.map((w) => (
                <AppSelectionChip
                  key={w}
                  label={String(w)}
                  selected={String(w) === width}
                  onTap={() => handleWidthSelect(w)}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setManualMode((m) => ({ ...m, width: true }));
                setTimeout(() => widthInputRef.current?.focus(), 50);
              }}
              className={cn("px-3 pb-2 text-teal-700 underline", textStyle.caption)}
            >
              {t("orEnterManually")}
            </button>
          </>
        )}
      </PickerSection>

      {/* Aspect Ratio */}
      <PickerSection
        label={t("aspectRatio")}
        value={aspectRatio}
        isOpen={openStep === "aspect"}
        onToggle={() => toggleStep("aspect")}
      >
        {manualMode.aspect ? (
          <div className="p-3">
            <AppInputField
              inputRef={aspectInputRef}
              type="number"
              inputMode="numeric"
              value={aspectRatio}
              onChange={onAspectRatioChange}
              onSubmit={() => { if (aspectRatio) setOpenStep("rim"); }}
              placeholder={t("selectAspectRatio")}
              autoFocus
            />
          </div>
        ) : (
          <>
            <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto p-3">
              {profiles.map((p) => (
                <AppSelectionChip
                  key={p}
                  label={String(p)}
                  selected={String(p) === aspectRatio}
                  onTap={() => handleAspectSelect(p)}
                />
              ))}
              {!width && (
                <p className={cn(textStyle.caption, "text-slate-400")}>{t("selectWidth")}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setManualMode((m) => ({ ...m, aspect: true }));
                setTimeout(() => aspectInputRef.current?.focus(), 50);
              }}
              className={cn("px-3 pb-2 text-teal-700 underline", textStyle.caption)}
            >
              {t("orEnterManually")}
            </button>
          </>
        )}
      </PickerSection>

      {/* Rim Diameter */}
      <PickerSection
        label={t("rimDiameter")}
        value={rimDiameter}
        isOpen={openStep === "rim"}
        onToggle={() => toggleStep("rim")}
      >
        {manualMode.rim ? (
          <div className="p-3">
            <AppInputField
              inputRef={rimInputRef}
              type="number"
              inputMode="numeric"
              value={rimDiameter}
              onChange={onRimDiameterChange}
              onSubmit={() => { if (rimDiameter) setOpenStep(null); }}
              placeholder={t("selectRimDiameter")}
              autoFocus
            />
          </div>
        ) : (
          <>
            <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto p-3">
              {rims.map((r) => (
                <AppSelectionChip
                  key={r}
                  label={String(r)}
                  selected={String(r) === rimDiameter}
                  onTap={() => handleRimSelect(r)}
                />
              ))}
              {(!width || !aspectRatio) && (
                <p className={cn(textStyle.caption, "text-slate-400")}>{t("selectAspectRatio")}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setManualMode((m) => ({ ...m, rim: true }));
                setTimeout(() => rimInputRef.current?.focus(), 50);
              }}
              className={cn("px-3 pb-2 text-teal-700 underline", textStyle.caption)}
            >
              {t("orEnterManually")}
            </button>
          </>
        )}
      </PickerSection>
    </div>
  );
};

// ── Internal: collapsible section ────────────────────

interface PickerSectionProps {
  label: string;
  value: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

const PickerSection = ({ label, value, isOpen, onToggle, children }: PickerSectionProps) => (
  <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
    <button
      type="button"
      onClick={onToggle}
      className="flex w-full items-center justify-between px-4 py-3"
    >
      <span className={cn(textStyle.label, "text-slate-900")}>{label}</span>
      <div className="flex items-center gap-2">
        {value && (
          <AppInfoChip label={value} type="info" />
        )}
        {isOpen ? (
          <ChevronUp className="h-4 w-4 text-slate-500" />
        ) : (
          <ChevronDown className="h-4 w-4 text-slate-500" />
        )}
      </div>
    </button>
    {isOpen && <div className="border-t border-slate-200">{children}</div>}
  </div>
);
