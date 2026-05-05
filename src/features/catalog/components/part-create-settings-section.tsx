"use client";

import { useTranslations } from "next-intl";
import { useFormContext, useWatch } from "react-hook-form";

import { PartCreateCategoryPicker } from "@/features/catalog/components/part-create-category-picker";
import { PartCreateSupplierPicker } from "@/features/catalog/components/part-create-supplier-picker";
import type { PartCreateFormValues } from "@/features/catalog/lib/part-create-schema";
import type {
  CatalogItemTagRef,
  CatalogLaborInitPricing,
  CatalogPartInitQboItem,
} from "@/features/catalog/lib/catalog-api-types";

interface PartSelectableTag {
  _id: string;
  categoryId?: string;
  name?: string;
}

interface PartCreateSettingsSectionProps {
  disabled: boolean;
  companyId: string | null;
  shopId: string | null;
  pricings: CatalogLaborInitPricing[];
  qboItems: CatalogPartInitQboItem[];
  availableTags: CatalogItemTagRef[];
  onSectionRef?: (id: "classification" | "settings" | "advanced", el: HTMLDivElement | null) => void;
}

export const PartCreateSettingsSection = ({
  disabled,
  companyId,
  shopId,
  pricings,
  qboItems,
  availableTags,
  onSectionRef,
}: PartCreateSettingsSectionProps) => {
  const t = useTranslations("catalog");
  const form = useFormContext<PartCreateFormValues>();
  const selectedTags = useWatch({ control: form.control, name: "tags" }) ?? [];
  const selectableTags: PartSelectableTag[] = availableTags
    .filter((tag): tag is CatalogItemTagRef & { _id: string } => typeof tag._id === "string")
    .map((tag) => ({ _id: tag._id, categoryId: tag.categoryId, name: tag.name }));

  function toggleTag(tag: PartSelectableTag, enabled: boolean) {
    const current = form.getValues("tags") ?? [];
    if (enabled) {
      if (current.some((entry) => entry._id === tag._id)) return;
      form.setValue("tags", [...current, tag], { shouldDirty: true });
      return;
    }
    form.setValue(
      "tags",
      current.filter((entry) => entry._id !== tag._id),
      { shouldDirty: true }
    );
  }

  return (
    <section>
      <div
        ref={(el) => onSectionRef?.("classification", el)}
        className="space-y-4 border-b border-slate-100 px-6 py-5 dark:border-navy-700"
      >
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {t("partCreateClassificationSection")}
        </h3>
        <PartCreateCategoryPicker companyId={companyId} shopId={shopId} disabled={disabled} />
        <PartCreateSupplierPicker companyId={companyId} shopId={shopId} disabled={disabled} />
      </div>

      <div
        ref={(el) => onSectionRef?.("settings", el)}
        className="space-y-4 border-b border-slate-100 px-6 py-5 dark:border-navy-700"
      >
        <section className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {t("partCreateStatusSection")}
          </h3>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <input
                type="radio"
                checked={Boolean(form.watch("status"))}
                onChange={() => form.setValue("status", true)}
                disabled={disabled}
              />
              {t("partCreateStatusActive")}
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <input
                type="radio"
                checked={!form.watch("status")}
                onChange={() => form.setValue("status", false)}
                disabled={disabled}
              />
              {t("partCreateStatusInactive")}
            </label>
          </div>
        </section>

        <section className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {t("partCreateMatrixSection")}
          </h3>
          <select
            id="part-create-pricing-id"
            disabled={disabled}
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-navy-600 dark:bg-navy-950 dark:text-slate-100"
            value={form.watch("pricing")?.pricingId ?? ""}
            onChange={(event) => {
              const selected = pricings.find((entry) => entry._id === event.target.value);
              form.setValue(
                "pricing",
                selected
                  ? {
                      pricingId: selected._id,
                      name: selected.name,
                    }
                  : undefined,
                { shouldDirty: true }
              );
            }}
          >
            <option value="">{t("partCreateMatrixPlaceholder")}</option>
            {pricings.map((entry) => (
              <option key={entry._id} value={entry._id}>
                {entry.name}
              </option>
            ))}
          </select>
        </section>

        <section className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {t("partCreateSettingsSection")}
          </h3>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <input type="checkbox" disabled={disabled} {...form.register("isTaxable")} />
              {t("partCreateSettingTaxable")}
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <input type="checkbox" disabled={disabled} {...form.register("commissionable")} />
              {t("partCreateSettingCommissionable")}
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <input type="checkbox" disabled={disabled} {...form.register("displayDescOnOrder")} />
              {t("partCreateSettingShowDescription")}
            </label>
          </div>
        </section>
      </div>

      <div ref={(el) => onSectionRef?.("advanced", el)} className="space-y-3 px-6 py-5">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {t("partCreateAdvancedSection")}
        </h3>

        <div>
          <label
            htmlFor="part-create-qbo-ref"
            className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            {t("partCreateQboLabel")}
          </label>
          <select
            id="part-create-qbo-ref"
            disabled={disabled}
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-navy-600 dark:bg-navy-950 dark:text-slate-100"
            {...form.register("qboItemRefId")}
          >
            <option value="">{t("partCreateQboPlaceholder")}</option>
            {qboItems.map((entry) => (
              <option key={entry._id} value={entry.qboId ?? entry._id}>
                {entry.title ?? entry.qboId ?? entry._id}
              </option>
            ))}
          </select>
        </div>

        <div>
          <p className="mb-1 text-sm font-medium text-slate-700 dark:text-slate-200">
            {t("partCreateTagsLabel")}
          </p>
          <div className="max-h-28 space-y-1 overflow-y-auto rounded-lg border border-slate-200 px-2 py-2 dark:border-navy-600">
            {selectableTags.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">{t("partCreateTagsEmpty")}</p>
            ) : (
              selectableTags.map((tag) => {
                const checked = selectedTags.some((entry) => entry._id === tag._id);
                return (
                  <label
                    key={tag._id}
                    className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled}
                      onChange={(event) => toggleTag(tag, event.target.checked)}
                    />
                    {tag.name ?? tag._id}
                  </label>
                );
              })
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="part-create-notes"
            className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            {t("partCreateNotesLabel")}
          </label>
          <textarea
            id="part-create-notes"
            rows={2}
            disabled={disabled}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-700/20 dark:border-navy-600 dark:bg-navy-950 dark:text-slate-100 dark:focus:border-teal-400 dark:focus:ring-teal-400/30"
            {...form.register("notes")}
          />
        </div>

        <div>
          <label
            htmlFor="part-create-internal-notes"
            className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            {t("partCreateInternalNotesLabel")}
          </label>
          <textarea
            id="part-create-internal-notes"
            rows={2}
            disabled={disabled}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-700/20 dark:border-navy-600 dark:bg-navy-950 dark:text-slate-100 dark:focus:border-teal-400 dark:focus:ring-teal-400/30"
            {...form.register("internalNotes")}
          />
        </div>
      </div>
    </section>
  );
};
