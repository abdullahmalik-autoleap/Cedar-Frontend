"use client";

import { useEffect, useRef } from "react";
import { ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useFormContext, useWatch } from "react-hook-form";

import { Input } from "@/shared/components/ui/input";

import type { TireCreateFormValues } from "@/features/catalog/lib/tire-create-schema";

interface TireCreateSpecsSectionProps {
  disabled: boolean;
  companyId: string | null;
  shopId: string | null;
  onSectionRef?: (id: "specifications", el: HTMLDivElement | null) => void;
}

/**
 * Full set of tire types shown in the legacy AutoLeap "Add Tire" panel,
 * in the same display order as the legacy UI.
 *
 * Confirmed in `tire-1.har` (POST /items/create/tire payload):
 *   - 0: "Not Defined"          (isCommercial: false)
 *   - 1: "Passenger"            (isCommercial: false)
 *   - 2: "Light Truck/SUV"      (isCommercial: false)
 *
 * IDs 3-5 follow the legacy frontend's sequential mapping for the
 * remaining options. `isCommercial` flags match the legacy classification
 * (only Medium/Heavy Trucks is commercial).
 */
const TIRE_TYPE_OPTIONS = [
  { name: "Not Defined", tireTypeId: "0", isCommercial: false },
  { name: "Passenger", tireTypeId: "1", isCommercial: false },
  { name: "Light Truck/SUV", tireTypeId: "2", isCommercial: false },
  { name: "Medium/Heavy Trucks", tireTypeId: "3", isCommercial: true },
  { name: "Special Trailer", tireTypeId: "4", isCommercial: false },
  { name: "Agriculture", tireTypeId: "5", isCommercial: false },
] as const;

const SEASONALITY_OPTIONS = [
  { value: "", label: "tireCreateSeasonalityNone" },
  { value: "allSeason", label: "tireCreateSeasonalityAllSeason" },
  { value: "allWeather", label: "tireCreateSeasonalityAllWeather" },
  { value: "summer", label: "tireCreateSeasonalitySummer" },
  { value: "winter", label: "tireCreateSeasonalityWinter" },
  { value: "performance", label: "tireCreateSeasonalityPerformance" },
  { value: "touring", label: "tireCreateSeasonalityTouring" },
  { value: "highwayTerrain", label: "tireCreateSeasonalityHighwayTerrain" },
  { value: "allTerrain", label: "tireCreateSeasonalityAllTerrain" },
  { value: "mudTerrain", label: "tireCreateSeasonalityMudTerrain" },
] as const;

const KM_PER_MILE = 1.609344;

function convertMileage(raw: string, from: "miles" | "km", to: "miles" | "km"): string {
  if (from === to) return raw;
  const trimmed = raw.trim();
  if (!trimmed) return raw;
  const parsed = Number.parseFloat(trimmed);
  if (!Number.isFinite(parsed)) return raw;
  const converted = to === "km" ? parsed * KM_PER_MILE : parsed / KM_PER_MILE;
  // Round to a sensible precision so we don't show 19.30000000000004
  const rounded = Math.round(converted * 100) / 100;
  return String(rounded);
}

export const TireCreateSpecsSection = ({
  disabled,
  companyId,
  shopId,
  onSectionRef,
}: TireCreateSpecsSectionProps) => {
  const t = useTranslations("catalog");
  const form = useFormContext<TireCreateFormValues>();
  // Track the unit at last user-toggle so we know what to convert from. RHF's
  // `watch` would lag behind the change-event, so a ref is the right tool.
  const lastUnitRef = useRef<"miles" | "km">(form.getValues("mileageUnit"));

  const tireTypeId = useWatch({ control: form.control, name: "tireType" })?.tireTypeId;
  const warrantyQuery = { data: undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };
  const autoWarranty = warrantyQuery.data ?? null;

  // Mirror the resolved warranty onto the form's `isWarrantyEligible` flag so
  // the create/update payload stays consistent with the legacy app behaviour.
  useEffect(() => {
    if (warrantyQuery.isFetching) return;
    const next = Boolean(autoWarranty);
    if (form.getValues("isWarrantyEligible") !== next) {
      form.setValue("isWarrantyEligible", next, { shouldDirty: true });
    }
  }, [autoWarranty, warrantyQuery.isFetching, form]);

  function handleMileageUnitChange(nextUnit: "miles" | "km") {
    const prevUnit = lastUnitRef.current;
    if (prevUnit !== nextUnit) {
      const currentRating = form.getValues("mileageRating") ?? "";
      const converted = convertMileage(currentRating, prevUnit, nextUnit);
      if (converted !== currentRating) {
        form.setValue("mileageRating", converted, { shouldDirty: true });
      }
    }
    lastUnitRef.current = nextUnit;
    form.setValue("mileageUnit", nextUnit, { shouldDirty: true });
  }

  return (
    <section
      ref={(el) => onSectionRef?.("specifications", el as HTMLDivElement | null)}
      className="space-y-4 border-b border-slate-100 px-6 py-5 dark:border-navy-700"
    >
      <div className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {t("tireCreateClassifySection")}
        </h3>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-200">
              {t("tireCreateSeasonalityLabel")}
            </label>
            <select
              disabled={disabled}
              value={form.watch("seasonality")}
              onChange={(event) =>
                form.setValue("seasonality", event.target.value as TireCreateFormValues["seasonality"], {
                  shouldDirty: true,
                })
              }
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-navy-600 dark:bg-navy-950 dark:text-slate-100"
            >
              {SEASONALITY_OPTIONS.map((entry) => (
                <option key={entry.value || "none"} value={entry.value}>
                  {t(entry.label)}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-200">
              {t("tireCreateTireTypeLabel")}
            </label>
            <select
              disabled={disabled}
              value={form.watch("tireType")?.tireTypeId ?? ""}
              onChange={(event) => {
                const selected = TIRE_TYPE_OPTIONS.find((entry) => entry.tireTypeId === event.target.value);
                form.setValue("tireType", selected, { shouldDirty: true });
              }}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-navy-600 dark:bg-navy-950 dark:text-slate-100"
            >
              <option value="">{t("tireCreateTireTypePlaceholder")}</option>
              {TIRE_TYPE_OPTIONS.map((entry) => (
                <option key={entry.tireTypeId} value={entry.tireTypeId}>
                  {entry.name}
                </option>
              ))}
            </select>
            {autoWarranty ? (
              <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-800 dark:bg-teal-900/30 dark:text-teal-200">
                <ShieldCheck className="h-3 w-3" strokeWidth={1.5} />
                {t("tireCreateWarrantyAutoApplied", {
                  title: autoWarranty.title ?? autoWarranty._id,
                })}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {t("tireCreateDetailsSection")}
      </h3>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-200">
            {t("tireCreateLoadIndexLabel")}
          </label>
          <Input disabled={disabled} {...form.register("loadIndex")} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-200">
            {t("tireCreateLoadIndexDualLabel")}
          </label>
          <Input disabled={disabled} {...form.register("loadIndexDual")} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-200">
            {t("tireCreateSpeedRatingLabel")}
          </label>
          <Input disabled={disabled} {...form.register("speedRating")} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-200">
            {t("tireCreateLoadRangeLabel")}
          </label>
          <Input disabled={disabled} {...form.register("loadRange")} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-200">
            {t("tireCreateSideWallStyleLabel")}
          </label>
          <Input disabled={disabled} {...form.register("sideWallStyle")} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-200">
            {t("tireCreateUtqgLabel")}
          </label>
          <Input disabled={disabled} {...form.register("utqg")} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-200">
            {t("tireCreateWearLabel")}
          </label>
          <Input disabled={disabled} {...form.register("wear")} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-200">
            {t("tireCreateTractionLabel")}
          </label>
          <Input disabled={disabled} {...form.register("traction")} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-200">
            {t("tireCreateTempLabel")}
          </label>
          <Input disabled={disabled} {...form.register("temp")} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-200">
            {t("tireCreateMileageRatingLabel")}
          </label>
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <Input disabled={disabled} {...form.register("mileageRating")} />
            <select
              disabled={disabled}
              value={form.watch("mileageUnit")}
              onChange={(event) => handleMileageUnitChange(event.target.value as "miles" | "km")}
              className="h-10 rounded-lg border border-slate-200 bg-white px-2 text-xs dark:border-navy-600 dark:bg-navy-950 dark:text-slate-100"
            >
              <option value="miles">{t("tireCreateMileageUnitMiles")}</option>
              <option value="km">{t("tireCreateMileageUnitKm")}</option>
            </select>
          </div>
        </div>
      </div>
    </section>
  );
};
