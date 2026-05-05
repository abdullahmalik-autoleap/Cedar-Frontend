"use client";

import { useTranslations } from "next-intl";
import { useFormContext, useWatch } from "react-hook-form";

import type { LaborCreateFormValues } from "@/features/catalog/lib/labor-create-schema";
import { LaborCreateCategoryPicker } from "@/features/catalog/components/labor-create-category-picker";
import type {
  CatalogItemTagRef,
  CatalogLaborInitQboItem,
} from "@/features/catalog/lib/catalog-api-types";

interface LaborSelectableTag {
  _id: string;
  categoryId?: string;
  name?: string;
}

interface LaborCreateDetailsSidebarProps {
  disabled: boolean;
  companyId: string | null;
  shopId: string | null;
  qboItems: CatalogLaborInitQboItem[];
  availableTags: CatalogItemTagRef[];
  onSectionRef: (id: "quickBooksOnline" | "tags" | "notes", element: HTMLDivElement | null) => void;
}

export function LaborCreateDetailsSidebar({
  disabled,
  companyId,
  shopId,
  qboItems,
  availableTags,
  onSectionRef,
}: LaborCreateDetailsSidebarProps) {
  const t = useTranslations("catalog");
  const form = useFormContext<LaborCreateFormValues>();
  const selectedTags = useWatch({ control: form.control, name: "tags" }) ?? [];
  const selectableTags: LaborSelectableTag[] = availableTags
    .filter((tag): tag is CatalogItemTagRef & { _id: string } => typeof tag._id === "string")
    .map((tag) => ({ _id: tag._id, categoryId: tag.categoryId, name: tag.name }));

  function toggleTag(tag: LaborSelectableTag, enabled: boolean) {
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
    <aside className="space-y-4 border-l border-gray-100 pl-6 dark:border-gray-800">
      <section className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
          {t("laborCreateStatusSection")}
        </h3>
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
            <input
              type="radio"
              checked={Boolean(form.watch("status"))}
              onChange={() => form.setValue("status", true)}
              disabled={disabled}
            />
            {t("laborCreateStatusActive")}
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
            <input
              type="radio"
              checked={!form.watch("status")}
              onChange={() => form.setValue("status", false)}
              disabled={disabled}
            />
            {t("laborCreateStatusInactive")}
          </label>
        </div>
      </section>

      <LaborCreateCategoryPicker companyId={companyId} shopId={shopId} disabled={disabled} />

      <section className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
          {t("laborCreateSettingsSection")}
        </h3>
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
            <input type="checkbox" disabled={disabled} {...form.register("isTaxable")} />
            {t("laborCreateSettingTaxable")}
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
            <input type="checkbox" disabled={disabled} {...form.register("commissionable")} />
            {t("laborCreateSettingCommissionable")}
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
            <input type="checkbox" disabled={disabled} {...form.register("displayHoursOnOrder")} />
            {t("laborCreateSettingShowHours")}
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
            <input type="checkbox" disabled={disabled} {...form.register("displayDescOnOrder")} />
            {t("laborCreateSettingShowDescription")}
          </label>
        </div>
      </section>

      <div
        ref={(element) => {
          onSectionRef("quickBooksOnline", element);
        }}
      >
        <section className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
            {t("laborCreateQboLabel")}
          </h3>
          <select
            id="labor-create-qbo-ref"
            disabled={disabled}
            className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm dark:border-gray-600 dark:bg-gray-950 dark:text-gray-100"
            {...form.register("qboItemRefId")}
          >
            <option value="">{t("laborCreateQboPlaceholder")}</option>
            {qboItems.map((entry) => (
              <option key={entry._id} value={entry.qboId ?? entry._id}>
                {entry.title ?? entry.qboId ?? entry._id}
              </option>
            ))}
          </select>
        </section>
      </div>

      <div
        ref={(element) => {
          onSectionRef("tags", element);
        }}
      >
        <section className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
            {t("laborCreateTagsLabel")}
          </h3>
          <div className="max-h-28 space-y-1 overflow-y-auto rounded-lg border border-gray-200 px-2 py-2 dark:border-gray-700">
            {selectableTags.length === 0 ? (
              <p className="text-xs text-gray-500 dark:text-gray-400">{t("laborCreateTagsEmpty")}</p>
            ) : (
              selectableTags.map((tag) => {
                const checked = selectedTags.some((entry) => entry._id === tag._id);
                return (
                  <label key={tag._id} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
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
        </section>
      </div>

      <div
        ref={(element) => {
          onSectionRef("notes", element);
        }}
      >
        <section className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
            {t("laborCreateNotesLabel")}
          </h3>
          <div>
            <label
              htmlFor="labor-create-notes"
              className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200"
            >
              {t("laborCreateNotesLabel")}
            </label>
            <textarea
              id="labor-create-notes"
              rows={2}
              disabled={disabled}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-700/20 dark:border-gray-600 dark:bg-gray-950 dark:text-gray-100 dark:focus:border-teal-400 dark:focus:ring-teal-400/30"
              {...form.register("notes")}
            />
          </div>

          <div>
            <label
              htmlFor="labor-create-internal-notes"
              className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200"
            >
              {t("laborCreateInternalNotesLabel")}
            </label>
            <textarea
              id="labor-create-internal-notes"
              rows={2}
              disabled={disabled}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-700/20 dark:border-gray-600 dark:bg-gray-950 dark:text-gray-100 dark:focus:border-teal-400 dark:focus:ring-teal-400/30"
              {...form.register("internalNotes")}
            />
          </div>
        </section>
      </div>
    </aside>
  );
}
