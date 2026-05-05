"use client"; // Client: form context + interactive selects

// ── Imports ──────────────────────────────────────────

import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { Controller, useFormContext, useWatch } from "react-hook-form";

import { Input } from "@/shared/components/ui/input";

import type { CatalogInspectionRow } from "@/features/catalog/lib/catalog-api-types";

import type { TireStorageCreateFormValues } from "@/features/catalog/lib/tire-storage-create-schema";

// ── Types ────────────────────────────────────────────

interface TireStorageBasicSectionProps {
  disabled: boolean;
  inspections: CatalogInspectionRow[];
}

// ── Component ────────────────────────────────────────

export const TireStorageBasicSection = ({
  disabled,
  inspections,
}: TireStorageBasicSectionProps) => {
  const t = useTranslations("catalog");
  const {
    register,
    control,
    setValue,
    formState: { errors },
  } = useFormContext<TireStorageCreateFormValues>();

  const pricingType = useWatch({ control, name: "pricingType" });
  const isPerTire = pricingType === "perTire";

  return (
    <div className="divide-y divide-slate-100 dark:divide-navy-700">
      <div className="px-6 py-5">
        <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-200">
          {t("tireStorageSectionBasicInfo")}
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <Input
            {...register("count", { valueAsNumber: true })}
            label={t("tireStorageFieldTireCount")}
            type="number"
            min={0}
            step="1"
            disabled={disabled}
            placeholder={t("tireStorageFieldTireCountPlaceholder")}
          />
          <div>
            <label htmlFor="tire-storage-inspection" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t("tireStorageFieldInspection")} <span className="text-red-500">*</span>
            </label>
            <Controller
              control={control}
              name="inspectionId"
              render={({ field }) => (
                <div className="relative">
                  <select
                    id="tire-storage-inspection"
                    value={field.value}
                    onChange={(e) => {
                      const selected = inspections.find((i) => i._id === e.target.value);
                      field.onChange(e.target.value);
                      setValue("inspectionName", selected?.title ?? "", { shouldDirty: true });
                    }}
                    disabled={disabled}
                    aria-invalid={!!errors.inspectionId}
                    className="w-full appearance-none rounded-md border border-slate-200 bg-white py-2 pl-3 pr-8 text-sm text-slate-700 focus:border-teal-600 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:border-navy-600 dark:bg-navy-800 dark:text-slate-200"
                  >
                    <option value="">{t("tireStorageInspectionPlaceholder")}</option>
                    {inspections.map((insp) => (
                      <option key={insp._id} value={insp._id}>
                        {insp.title ?? insp._id}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" strokeWidth={1.5} />
                </div>
              )}
            />
            {errors.inspectionId && (
              <p className="mt-1 text-xs text-red-600" role="alert">
                {t("tireStorageInspectionRequired")}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4">
          <Input
            {...register("title")}
            label={t("tireStorageFieldTitleEN")}
            required
            disabled={disabled}
            placeholder={t("tireStorageFieldTitleENPlaceholder")}
            errorMessage={errors.title?.message}
          />
          <Input
            {...register("titleFR")}
            label={t("tireStorageFieldTitleFR")}
            disabled={disabled}
            placeholder={t("tireStorageFieldTitleFRPlaceholder")}
          />
        </div>
      </div>

      <div className="px-6 py-5">
        <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-200">
          {t("tireStorageSectionPricing")}
        </h3>

        <div className="mb-4 flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            {t("tireStoragePricingLabel")}
          </span>
          <div className="inline-flex overflow-hidden rounded-lg border border-slate-200 dark:border-navy-600">
            {(["perTire", "flatFee"] as const).map((type) => (
              <button
                key={type}
                type="button"
                disabled={disabled}
                onClick={() => setValue("pricingType", type, { shouldDirty: true })}
                className={[
                  "px-4 py-1.5 text-sm font-semibold transition-colors",
                  pricingType === type
                    ? "bg-teal-600 text-white"
                    : "bg-white text-slate-600 hover:bg-slate-50 dark:bg-navy-800 dark:text-slate-300 dark:hover:bg-navy-700",
                  disabled ? "cursor-not-allowed opacity-60" : "",
                ].join(" ")}
              >
                {t(type === "perTire" ? "tireStoragePricingPerTire" : "tireStoragePricingFlatFee")}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            {...register("cost", { valueAsNumber: true })}
            label={isPerTire ? t("tireStorageFieldCostPerTire") : t("tireStorageFieldCostTotal")}
            required
            type="number"
            min={0}
            step="0.01"
            disabled={disabled}
            placeholder={isPerTire ? t("tireStorageCostPerTirePlaceholder") : t("tireStorageCostTotalPlaceholder")}
          />
          <Input
            {...register("price", { valueAsNumber: true })}
            label={isPerTire ? t("tireStorageFieldPricePerTire") : t("tireStorageFieldPriceTotal")}
            required
            type="number"
            min={0}
            step="0.01"
            disabled={disabled}
            placeholder={isPerTire ? t("tireStoragePricePerTirePlaceholder") : t("tireStoragePriceTotalPlaceholder")}
          />
        </div>
      </div>
    </div>
  );
};
