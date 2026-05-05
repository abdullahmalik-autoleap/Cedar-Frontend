"use client"; // Client: form state for VIN/mileage inputs

import { useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";

import { AppBottomSheet } from "@/shared/components/ui/app-bottom-sheet";
import { AppButton } from "@/shared/components/ui/app-button";
import { AppInputField } from "@/shared/components/ui/app-input-field";
import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import type { MileageRequiredResponse } from "../../types";

// ── Types ────────────────────────────────────────────

interface VehicleInfoSheetProps {
  open: boolean;
  onDismiss: () => void;
  gateData: MileageRequiredResponse;
  onSave: (vin: string, mileage: string) => void;
  isSaving: boolean;
}

// ── Component ────────────────────────────────────────

export const VehicleInfoSheet = ({
  open,
  onDismiss,
  gateData,
  onSave,
  isSaving,
}: VehicleInfoSheetProps) => {
  const t = useTranslations("techJobDetail");

  const showVinInput = gateData.required.isVinRequired;
  const title = showVinInput
    ? t("vinAndMileageRequired")
    : t("mileageRequired");

  const [vinValue, setVinValue] = useState(gateData.vehicle.VIN || "");
  const [mileageValue, setMileageValue] = useState("");
  const mileageInputRef = useRef<HTMLInputElement>(null);

  const odm = gateData.vehicle.ODM;
  const lastReading = odm.length > 0 ? odm[odm.length - 1] : undefined;

  const canSubmit =
    mileageValue.trim() !== "" &&
    (!showVinInput || vinValue.trim() !== "");

  const handleSubmit = () => {
    if (canSubmit && !isSaving) {
      onSave(vinValue, mileageValue);
    }
  };

  return (
    <AppBottomSheet open={open} onDismiss={onDismiss} title={title}>
      <div className="flex flex-col gap-3">
        <p className={cn(textStyle.caption, "text-slate-500")}>
          {gateData.vehicle.name}
          {lastReading?.reading != null && (
            <> &middot; {t("lastReading")}: {lastReading.reading.toLocaleString()}</>
          )}
        </p>

        {showVinInput && (
          <AppInputField
            placeholder={t("enterVin")}
            value={vinValue}
            onChange={setVinValue}
            autoFocus
            onSubmit={() => mileageInputRef.current?.focus()}
          />
        )}

        <AppInputField
          placeholder={t("enterMileage")}
          value={mileageValue}
          onChange={setMileageValue}
          type="number"
          inputMode="numeric"
          autoFocus={!showVinInput}
          inputRef={mileageInputRef}
          onSubmit={handleSubmit}
        />

        <div className="flex items-center gap-2 pt-1">
          <AppButton
            text={t("cancel")}
            buttonStyle="secondary"
            buttonType="ghost"
            height={36}
            onPress={onDismiss}
          />
          <AppButton
            text={t("saveAndStart")}
            buttonStyle="primary"
            buttonType="filled"
            height={36}
            leftIcon={isSaving ? <LoaderCircle className="h-3 w-3 animate-spin" /> : undefined}
            onPress={canSubmit ? handleSubmit : undefined}
          />
        </div>
      </div>
    </AppBottomSheet>
  );
};
