"use client";

import { useMemo, useRef, useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useFormContext, useWatch } from "react-hook-form";

import { Input } from "@/shared/components/ui/input";
import { CatalogTranslatableFields } from "./catalog-translatable-fields";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { useDropdownDismiss } from "@/shared/hooks/use-dropdown-dismiss";

import { TireTagMultiSelect } from "@/features/catalog/components/tire-tag-multi-select";
import type { TireCreateFormValues } from "@/features/catalog/lib/tire-create-schema";
import type {
  CatalogItemTagRef,
  CatalogPartInitQboItem,
  CatalogTireInitLocation,
  CatalogTireInitSupplier,
} from "@/features/catalog/lib/catalog-api-types";

interface TireCreateSettingsSectionProps {
  disabled: boolean;
  companyId: string | null;
  shopId: string | null;
  qboItems: CatalogPartInitQboItem[];
  suppliers: CatalogTireInitSupplier[];
  availableTags: CatalogItemTagRef[];
  availableLocations: CatalogTireInitLocation[];
  onSectionRef?: (id: "settings" | "description" | "advanced", el: HTMLDivElement | null) => void;
}

function mapSalesCodeValue(value: unknown): Record<string, unknown> {
  if (value == null) return {};
  if (typeof value === "object") return value as Record<string, unknown>;
  if (typeof value === "string") return { title: value };
  return {};
}

export const TireCreateSettingsSection = ({
  disabled,
  companyId,
  shopId,
  qboItems,
  suppliers,
  availableTags,
  availableLocations,
  onSectionRef,
}: TireCreateSettingsSectionProps) => {
  const t = useTranslations("catalog");
  const form = useFormContext<TireCreateFormValues>();
  const ready = companyId != null && shopId != null;
  const [categorySearch, setCategorySearch] = useState("");
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const categoryContainerRef = useRef<HTMLDivElement>(null);
  const debouncedCategorySearch = useDebouncedValue(categorySearch, 250).trim();

  const [supplierSearch, setSupplierSearch] = useState("");
  const [supplierDropdownOpen, setSupplierDropdownOpen] = useState(false);
  const supplierContainerRef = useRef<HTMLDivElement>(null);

  const [locationSearch, setLocationSearch] = useState("");
  const [locationDropdownOpen, setLocationDropdownOpen] = useState(false);
  const locationContainerRef = useRef<HTMLDivElement>(null);

  const categoriesQuery = { data: undefined as { categories?: Array<{ _id: string; categoryId?: string; categoryName?: string; salesCode?: unknown }> } | undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  const categories = useMemo(() => categoriesQuery.data?.categories ?? [], [categoriesQuery.data?.categories]);

  useDropdownDismiss(categoryDropdownOpen, categoryContainerRef, () => setCategoryDropdownOpen(false));
  useDropdownDismiss(supplierDropdownOpen, supplierContainerRef, () => setSupplierDropdownOpen(false));
  useDropdownDismiss(locationDropdownOpen, locationContainerRef, () => setLocationDropdownOpen(false));

  function handleCategorySelect(entry: (typeof categories)[number]) {
    form.setValue(
      "category",
      {
        _id: entry._id,
        name: entry.categoryName,
        categoryId: entry.categoryId,
        categoryName: entry.categoryName,
      },
      { shouldDirty: true, shouldValidate: true }
    );
    form.setValue("salesCode", mapSalesCodeValue(entry.salesCode), { shouldDirty: true });
    setCategorySearch("");
    setCategoryDropdownOpen(false);
  }

  function handleCategoryClear() {
    form.setValue("category", undefined, { shouldDirty: true, shouldValidate: true });
    form.setValue("salesCode", {}, { shouldDirty: true });
    setCategorySearch("");
  }

  const filteredSuppliers = useMemo(() => {
    const term = supplierSearch.toLowerCase().trim();
    if (!term) return suppliers;
    return suppliers.filter((s) => s.name?.toLowerCase().includes(term));
  }, [suppliers, supplierSearch]);

  function handleSupplierSelect(entry: CatalogTireInitSupplier) {
    form.setValue("supplier", { supplierId: entry._id, name: entry.name }, { shouldDirty: true });
    setSupplierSearch("");
    setSupplierDropdownOpen(false);
  }

  function handleSupplierClear() {
    form.setValue("supplier", undefined, { shouldDirty: true });
    setSupplierSearch("");
  }

  const selectedLocations = useWatch({ control: form.control, name: "locations" }) ?? [];
  const filteredLocations = useMemo(() => {
    const term = locationSearch.toLowerCase().trim();
    const list = availableLocations.filter((loc): loc is CatalogTireInitLocation & { _id: string } =>
      typeof loc._id === "string"
    );
    if (!term) return list;
    return list.filter((loc) => loc.title?.toLowerCase().includes(term));
  }, [availableLocations, locationSearch]);

  function toggleLocation(loc: CatalogTireInitLocation & { _id: string }) {
    const current = form.getValues("locations") ?? [];
    const exists = current.some((entry) => entry.locationId === loc._id);
    if (exists) {
      form.setValue(
        "locations",
        current.filter((entry) => entry.locationId !== loc._id),
        { shouldDirty: true }
      );
      return;
    }
    form.setValue(
      "locations",
      [
        ...current,
        {
          locationId: loc._id,
          ...(loc.title ? { name: loc.title } : {}),
          ...(loc.warehouseId ? { warehouseId: loc.warehouseId } : {}),
        },
      ],
      { shouldDirty: true }
    );
  }

  function removeLocation(locationId: string) {
    const current = form.getValues("locations") ?? [];
    form.setValue(
      "locations",
      current.filter((entry) => entry.locationId !== locationId),
      { shouldDirty: true }
    );
  }

  // Numeric-input helper: keep the form value as a clean number (NaN-safe).
  function handleNumberChange(name: "maxQuantity" | "restockLevel") {
    return (event: React.ChangeEvent<HTMLInputElement>) => {
      const next = event.target.value;
      const parsed = next.trim() === "" ? 0 : Number(next);
      form.setValue(name, Number.isFinite(parsed) ? parsed : 0, {
        shouldDirty: true,
        shouldValidate: true,
      });
    };
  }

  const hasMarkedInventory = Boolean(form.watch("hasMarkedInventory"));

  return (
    <section>
      <div
        ref={(el) => onSectionRef?.("settings", el)}
        className="space-y-4 border-b border-slate-100 px-6 py-5 dark:border-navy-700"
      >
        <div className="space-y-3 border-b border-slate-100 pb-4 dark:border-navy-700">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {t("tireCreateLookupsSection")}
          </h3>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-200">{t("tireCreateCategoryLabel")}</label>
            <div ref={categoryContainerRef} className="relative">
              {form.watch("category")?.categoryName ? (
                <div className="flex h-10 items-center rounded-lg border border-slate-200 bg-white dark:border-navy-600 dark:bg-navy-950">
                  <span className="flex-1 truncate px-3 text-sm text-slate-900 dark:text-slate-100">
                    {form.watch("category")?.categoryName}
                  </span>
                  <button
                    type="button"
                    onClick={handleCategoryClear}
                    disabled={disabled}
                    className="mr-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-navy-700 dark:hover:text-slate-200"
                    aria-label={t("tireCreateCategoryClear")}
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              ) : (
                <div className="relative">
                  <input
                    type="text"
                    autoComplete="off"
                    value={categorySearch}
                    onChange={(e) => {
                      setCategorySearch(e.target.value);
                      setCategoryDropdownOpen(true);
                    }}
                    onFocus={() => setCategoryDropdownOpen(true)}
                    disabled={disabled || !ready}
                    placeholder={t("tireCreateCategorySearchPlaceholder")}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-sm text-slate-900 shadow-sm outline-none ring-teal-700/20 placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 dark:border-navy-600 dark:bg-navy-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-400 dark:focus:ring-teal-400/30"
                  />
                  <ChevronDown
                    className={`pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-transform dark:text-slate-500 ${categoryDropdownOpen ? "rotate-180" : ""}`}
                    strokeWidth={1.5}
                  />
                </div>
              )}

              {categoryDropdownOpen && !form.watch("category")?.categoryName ? (
                <ul className="absolute z-50 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-navy-600 dark:bg-navy-900">
                  {categoriesQuery.isFetching && categories.length === 0 ? (
                    <li className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">{t("tireCreateCategoryLoading")}</li>
                  ) : categories.length === 0 ? (
                    <li className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">{t("tireCreateCategoryEmpty")}</li>
                  ) : (
                    categories.map((entry) => (
                      <li key={entry._id}>
                        <button
                          type="button"
                          onClick={() => handleCategorySelect(entry)}
                          className="flex w-full items-center px-3 py-2 text-left text-sm text-slate-800 transition-colors hover:bg-teal-50 hover:text-teal-800 dark:text-slate-200 dark:hover:bg-teal-900/30 dark:hover:text-teal-200"
                        >
                          {entry.categoryName}
                        </button>
                      </li>
                    ))
                  )}
                </ul>
              ) : null}
            </div>
          </div>

        </div>

        {/* ── Inventory Details ─────────────────────────────────────── */}
        <div className="space-y-3 border-b border-slate-100 pb-4 dark:border-navy-700">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {t("tireCreateInventoryDetailsSection")}
            </h3>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                disabled={disabled}
                checked={hasMarkedInventory}
                onChange={(e) =>
                  form.setValue("hasMarkedInventory", e.target.checked, { shouldDirty: true })
                }
                className="accent-teal-600"
              />
              {t("tireCreateMarkAsInventoryLabel")}
            </label>
          </div>

          {/* Inventory fields only exist when tracking inventory. Collapsed when
              `hasMarkedInventory` is false to mirror the legacy AutoLeap UI. */}
          {hasMarkedInventory ? (
            <>
              {/* Supplier */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-200">
                  {t("tireCreateSupplierSection")}
                </label>
                <div ref={supplierContainerRef} className="relative">
                  {form.watch("supplier")?.name ? (
                    <div className="flex h-10 items-center rounded-lg border border-slate-200 bg-white dark:border-navy-600 dark:bg-navy-950">
                      <span className="flex-1 truncate px-3 text-sm text-slate-900 dark:text-slate-100">
                        {form.watch("supplier")?.name}
                      </span>
                      <button
                        type="button"
                        onClick={handleSupplierClear}
                        disabled={disabled}
                        className="mr-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-navy-700 dark:hover:text-slate-200"
                        aria-label={t("tireCreateSupplierClear")}
                      >
                        <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  ) : (
                    <div className="relative">
                      <input
                        type="text"
                        autoComplete="off"
                        value={supplierSearch}
                        onChange={(e) => {
                          setSupplierSearch(e.target.value);
                          setSupplierDropdownOpen(true);
                        }}
                        onFocus={() => setSupplierDropdownOpen(true)}
                        disabled={disabled}
                        placeholder={t("tireCreateSupplierPlaceholder")}
                        className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-sm text-slate-900 shadow-sm outline-none ring-teal-700/20 placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 dark:border-navy-600 dark:bg-navy-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-400 dark:focus:ring-teal-400/30"
                      />
                      <ChevronDown
                        className={`pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-transform dark:text-slate-500 ${supplierDropdownOpen ? "rotate-180" : ""}`}
                        strokeWidth={1.5}
                      />
                    </div>
                  )}

                  {supplierDropdownOpen && !form.watch("supplier")?.name ? (
                    <ul className="absolute z-50 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-navy-600 dark:bg-navy-900">
                      {filteredSuppliers.length === 0 ? (
                        <li className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
                          {t("tireCreateSupplierEmpty")}
                        </li>
                      ) : (
                        filteredSuppliers.map((entry) => (
                          <li key={entry._id}>
                            <button
                              type="button"
                              onClick={() => handleSupplierSelect(entry)}
                              className="flex w-full items-center px-3 py-2 text-left text-sm text-slate-800 transition-colors hover:bg-teal-50 hover:text-teal-800 dark:text-slate-200 dark:hover:bg-teal-900/30 dark:hover:text-teal-200"
                            >
                              {entry.name}
                            </button>
                          </li>
                        ))
                      )}
                    </ul>
                  ) : null}
                </div>
              </div>

              {/* Min / Max Quantity */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label
                    htmlFor="tire-create-restock-level"
                    className="text-xs font-medium text-slate-700 dark:text-slate-200"
                  >
                    {t("tireCreateMinQuantityLabel")}
                  </label>
                  <Input
                    id="tire-create-restock-level"
                    type="number"
                    min={0}
                    step="any"
                    inputMode="decimal"
                    disabled={disabled}
                    placeholder={t("tireCreateMinQuantityPlaceholder")}
                    value={form.watch("restockLevel") || ""}
                    onChange={handleNumberChange("restockLevel")}
                  />
                </div>
                <div className="space-y-1">
                  <label
                    htmlFor="tire-create-max-quantity"
                    className="text-xs font-medium text-slate-700 dark:text-slate-200"
                  >
                    {t("tireCreateMaxQuantityLabel")}
                  </label>
                  <Input
                    id="tire-create-max-quantity"
                    type="number"
                    min={0}
                    step="any"
                    inputMode="decimal"
                    disabled={disabled}
                    placeholder={t("tireCreateMaxQuantityPlaceholder")}
                    value={form.watch("maxQuantity") || ""}
                    onChange={handleNumberChange("maxQuantity")}
                  />
                </div>
              </div>

              {/* Location multi-select */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-200">
                  {t("tireCreateLocationLabel")}
                </label>
                <div ref={locationContainerRef} className="relative">
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => setLocationDropdownOpen((open) => !open)}
                    className="flex h-10 w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3 text-left text-sm text-slate-900 shadow-sm outline-none ring-teal-700/20 focus:border-teal-600 focus:ring-2 dark:border-navy-600 dark:bg-navy-950 dark:text-slate-100 dark:focus:border-teal-400 dark:focus:ring-teal-400/30"
                  >
                    <span className="truncate">
                      {selectedLocations.length === 0
                        ? t("tireCreateLocationPlaceholder")
                        : t("tireCreateLocationSelectedCount", { count: selectedLocations.length })}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform dark:text-slate-500 ${locationDropdownOpen ? "rotate-180" : ""}`}
                      strokeWidth={1.5}
                    />
                  </button>

                  {locationDropdownOpen ? (
                    <div className="absolute z-50 mt-1 w-full rounded-lg border border-slate-200 bg-white shadow-lg dark:border-navy-600 dark:bg-navy-900">
                      <div className="border-b border-slate-100 p-2 dark:border-navy-700">
                        <input
                          type="text"
                          autoComplete="off"
                          value={locationSearch}
                          onChange={(e) => setLocationSearch(e.target.value)}
                          placeholder={t("tireCreateLocationSearchPlaceholder")}
                          className="h-9 w-full rounded-md border border-slate-200 bg-white px-2 text-sm outline-none focus:border-teal-600 dark:border-navy-600 dark:bg-navy-950 dark:text-slate-100 dark:focus:border-teal-400"
                        />
                      </div>
                      <ul className="max-h-56 overflow-y-auto py-1">
                        {filteredLocations.length === 0 ? (
                          <li className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
                            {t("tireCreateLocationEmpty")}
                          </li>
                        ) : (
                          filteredLocations.map((loc) => {
                            const checked = selectedLocations.some(
                              (entry) => entry.locationId === loc._id
                            );
                            return (
                              <li key={loc._id}>
                                <button
                                  type="button"
                                  onClick={() => toggleLocation(loc)}
                                  className="flex w-full items-center justify-between px-3 py-2 text-left text-sm text-slate-800 transition-colors hover:bg-teal-50 hover:text-teal-800 dark:text-slate-200 dark:hover:bg-teal-900/30 dark:hover:text-teal-200"
                                >
                                  <span className="truncate">{loc.title ?? loc._id}</span>
                                  {checked ? (
                                    <Check className="h-4 w-4 text-teal-600" strokeWidth={1.5} />
                                  ) : null}
                                </button>
                              </li>
                            );
                          })
                        )}
                      </ul>
                    </div>
                  ) : null}
                </div>

                {selectedLocations.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {selectedLocations.map((loc) => (
                      <span
                        key={loc.locationId}
                        className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800 dark:bg-teal-900/30 dark:text-teal-200"
                      >
                        {loc.name ?? loc.locationId}
                        <button
                          type="button"
                          onClick={() => removeLocation(loc.locationId)}
                          disabled={disabled}
                          className="ml-0.5 flex h-4 w-4 items-center justify-center rounded-full hover:bg-teal-200/60 dark:hover:bg-teal-800/60"
                          aria-label={t("tireCreateLocationRemove")}
                        >
                          <X className="h-3 w-3" strokeWidth={1.5} />
                        </button>
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            </>
          ) : null}
        </div>

        {/* ── Tire Settings ─────────────────────────────────────────── */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {t("tireCreateTireSettingsSection")}
          </h3>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <input type="checkbox" disabled={disabled} {...form.register("isTaxable")} />
              {t("tireCreateSettingTaxable")}
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                disabled={disabled}
                checked={Boolean(form.watch("status"))}
                onChange={(e) => form.setValue("status", e.target.checked, { shouldDirty: true })}
              />
              {t("tireCreateSettingActive")}
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <input type="checkbox" disabled={disabled} {...form.register("commissionable")} />
              {t("tireCreateSettingCommissionable")}
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <input type="checkbox" disabled={disabled} {...form.register("displayDescOnOrder")} />
              {t("tireCreateSettingShowDescription")}
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <input type="checkbox" disabled={disabled} {...form.register("displayHoursOnOrder")} />
              {t("tireCreateSettingShowQtyPrice")}
            </label>
          </div>

          {/* QBO item reference lives inside Tire Settings to match the legacy UI. */}
          <div className="space-y-1 pt-1">
            <label
              htmlFor="tire-create-qbo"
              className="block text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              {t("tireCreateQboLabel")}
            </label>
            <select
              id="tire-create-qbo"
              disabled={disabled}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-navy-600 dark:bg-navy-950 dark:text-slate-100"
              {...form.register("qboItemRefId")}
            >
              <option value="">{t("tireCreateQboPlaceholder")}</option>
              {qboItems.map((entry) => (
                <option key={entry._id} value={entry.qboId ?? entry._id}>
                  {entry.title ?? entry.qboId ?? entry._id}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div
        ref={(el) => onSectionRef?.("description", el)}
        className="space-y-2 border-b border-slate-100 px-6 py-5 dark:border-navy-700"
      >
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {t("tireCreateDescriptionSection")}
        </h3>
        <CatalogTranslatableFields<TireCreateFormValues>
          sourceName="description"
          frName="descriptionFR"
          esName="descriptionES"
          sourceLabel={t("tireCreateDescriptionLabel")}
          frLabel={t("tireCreateDescriptionFrLabel")}
          esLabel={t("tireCreateDescriptionEsLabel")}
          sourceId="tire-create-description"
          frId="tire-create-description-fr"
          esId="tire-create-description-es"
          disabled={disabled}
          multiline
          rows={3}
          copyLabel={t("tireCreateCopyFrench")}
          translateLabel={t("translateWithAi")}
          retranslateLabel={t("retranslateWithAi")}
          sourceChangedLabel={t("translationSourceChanged")}
          translationErrorLabel={t("translationFailedInline")}
        />
      </div>

      <section
        ref={(el) => onSectionRef?.("advanced", el as HTMLDivElement | null)}
        className="space-y-3 px-6 py-5"
      >
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {t("tireCreateAdvancedSection")}
        </h3>
        <div className="space-y-3 rounded-lg border border-slate-100 p-3 dark:border-navy-600">
          <TireTagMultiSelect
            disabled={disabled}
            companyId={companyId}
            shopId={shopId}
            availableTags={availableTags}
          />

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              {t("tireCreateNotesLabel")}
            </label>
            <textarea
              rows={2}
              disabled={disabled}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-700/20 dark:border-navy-600 dark:bg-navy-950 dark:text-slate-100 dark:focus:border-teal-400 dark:focus:ring-teal-400/30"
              {...form.register("notes")}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              {t("tireCreateInternalNotesLabel")}
            </label>
            <textarea
              rows={2}
              disabled={disabled}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-700/20 dark:border-navy-600 dark:bg-navy-950 dark:text-slate-100 dark:focus:border-teal-400 dark:focus:ring-teal-400/30"
              {...form.register("internalNotes")}
            />
          </div>
        </div>
      </section>
    </section>
  );
};
