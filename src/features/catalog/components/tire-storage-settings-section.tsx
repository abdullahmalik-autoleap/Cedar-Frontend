"use client"; // Client: form context + interactive toggles

// ── Imports ──────────────────────────────────────────

import { useState } from "react";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useFormContext, useWatch } from "react-hook-form";

import type { TireStorageCategoryRef } from "@/features/catalog/lib/catalog-api-types";

import type { TireStorageCreateFormValues } from "@/features/catalog/lib/tire-storage-create-schema";
import { AssignSalesCodeModal, type SelectedSalesCode } from "./assign-sales-code-modal";

import { TireStorageToggle } from "./tire-storage-toggle";

// ── Types ────────────────────────────────────────────

interface TireStorageSettingsSectionProps {
  disabled: boolean;
  category: TireStorageCategoryRef | null;
  companyId: string | null;
  shopId: string | null;
}

// ── Component ────────────────────────────────────────

export const TireStorageSettingsSection = ({
  disabled,
  category,
  companyId,
  shopId,
}: TireStorageSettingsSectionProps) => {
  const t = useTranslations("catalog");
  const { register, control, setValue } = useFormContext<TireStorageCreateFormValues>();
  const [salesCodeModalOpen, setSalesCodeModalOpen] = useState(false);

  const isTaxable = useWatch({ control, name: "isTaxable" });
  const status = useWatch({ control, name: "status" });
  const commissionable = useWatch({ control, name: "commissionable" });
  const displayDescOnOrder = useWatch({ control, name: "displayDescOnOrder" });
  const displayHoursOnOrder = useWatch({ control, name: "displayHoursOnOrder" });
  const salesCodeId = useWatch({ control, name: "salesCodeId" });
  const salesCodeShortName = useWatch({ control, name: "salesCodeShortName" });
  const salesCodeTitle = useWatch({ control, name: "salesCodeTitle" });

  function handleSalesCodeSelect(code: SelectedSalesCode) {
    setValue("salesCodeId", code.salesCodeId, { shouldDirty: true });
    setValue("salesCodePrimaryId", code.salesCodePrimaryId ?? "", { shouldDirty: true });
    setValue("salesCodeTitle", code.title, { shouldDirty: true });
    setValue("salesCodeShortName", code.shortName, { shouldDirty: true });
    setValue("salesGroupId", code.salesGroupId, { shouldDirty: true });
    setValue("salesGroupName", code.salesGroupName, { shouldDirty: true });
  }

  const textareaClass =
    "w-full resize-y rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-teal-600 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:border-navy-600 dark:bg-navy-800 dark:text-slate-200";

  return (
    <div className="divide-y divide-slate-100 dark:divide-navy-700">
      <div className="px-6 py-5">
        <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-200">
          {t("tireStorageSectionClassification")}
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t("tireStorageFieldCategory")}
            </label>
            <input
              type="text"
              readOnly
              value={category?.categoryName ?? t("tireStorageCategoryDefault")}
              className="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 dark:border-navy-600 dark:bg-navy-900 dark:text-slate-400"
            />
          </div>
          <div className="flex items-end">
            <button
              type="button"
              disabled={disabled}
              onClick={() => setSalesCodeModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-700 hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-amber-700 dark:bg-amber-900/20 dark:text-amber-400"
            >
              + {t("tireStorageAssignSalesCode")}
            </button>
          </div>
        </div>

        {salesCodeId && (
          <div className="mt-3 flex items-center gap-2 rounded-md border border-teal-200 bg-teal-50 px-3 py-2 dark:border-teal-800 dark:bg-teal-900/20">
            <span className="flex-1 text-sm text-teal-800 dark:text-teal-300">
              {salesCodeShortName} – {salesCodeTitle}
            </span>
            <button
              type="button"
              onClick={() => {
                setValue("salesCodeId", "", { shouldDirty: true });
                setValue("salesCodePrimaryId", "", { shouldDirty: true });
                setValue("salesCodeTitle", "", { shouldDirty: true });
                setValue("salesCodeShortName", "", { shouldDirty: true });
                setValue("salesGroupId", "", { shouldDirty: true });
                setValue("salesGroupName", "", { shouldDirty: true });
              }}
              className="shrink-0 rounded p-0.5 text-teal-500 hover:text-teal-700 dark:text-teal-400 dark:hover:text-teal-200"
              aria-label={t("salesCodeRemove")}
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>
        )}

        <AssignSalesCodeModal
          open={salesCodeModalOpen}
          onClose={() => setSalesCodeModalOpen(false)}
          onSelect={handleSalesCodeSelect}
          companyId={companyId}
          shopId={shopId}
        />
      </div>

      <div className="px-6 py-5">
        <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-200">
          {t("tireStorageSectionSettings")}
        </h3>
        <div className="space-y-3">
          <TireStorageToggle
            value={isTaxable}
            onChange={() => setValue("isTaxable", !isTaxable, { shouldDirty: true })}
            disabled={disabled}
            label={t("tireStorageSettingTaxable")}
          />
          <TireStorageToggle
            value={status}
            onChange={() => setValue("status", !status, { shouldDirty: true })}
            disabled={disabled}
            label={t("tireStorageSettingActive")}
          />
          <TireStorageToggle
            value={commissionable}
            onChange={() => setValue("commissionable", !commissionable, { shouldDirty: true })}
            disabled={disabled}
            label={t("tireStorageSettingCommissionable")}
          />
          <TireStorageToggle
            value={displayDescOnOrder}
            onChange={() => setValue("displayDescOnOrder", !displayDescOnOrder, { shouldDirty: true })}
            disabled={disabled}
            label={t("tireStorageSettingDisplayDesc")}
          />
          <TireStorageToggle
            value={displayHoursOnOrder}
            onChange={() => setValue("displayHoursOnOrder", !displayHoursOnOrder, { shouldDirty: true })}
            disabled={disabled}
            label={t("tireStorageSettingDisplayQtyPrice")}
          />
        </div>
      </div>

      <div className="px-6 py-5">
        <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-200">
          {t("tireStorageSectionNotes")}
        </h3>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            {t("tireStorageFieldNotes")}
          </label>
          <textarea
            {...register("internalNotes")}
            disabled={disabled}
            rows={3}
            placeholder={t("tireStorageFieldNotesPlaceholder")}
            className={textareaClass}
          />
        </div>
      </div>
    </div>
  );
};
