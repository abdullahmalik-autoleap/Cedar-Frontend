"use client"; // Client: portal, form, queries, tag creation

import { useCallback, useEffect, useRef, useState } from "react";
import { Controller, FormProvider, useForm, useFormContext, useWatch } from "react-hook-form";
// Controller is used by QboSelect
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronDown, DollarSign, Percent, Plus, Search, Settings2, Tag, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { CatalogItemDialogShell } from "@/features/catalog/components/catalog-item-dialog-shell";
import { useCatalogLanguages } from "@/features/catalog/lib/catalog-language-provider";

import type { CatalogItem, CatalogTagRecord } from "@/features/catalog/lib/catalog-api-types";

import {
  feeCreateFormSchema,
  getFeeCreateDefaultValues,
  getFeeEditDefaultValues,
  type FeeCreateFormValues,
} from "@/features/catalog/lib/fee-create-schema";
import { mapFeeCreateFormToPayload } from "@/features/catalog/lib/map-fee-create-payload";

// ── Types ────────────────────────────────────────────
export interface FeeCreateModalProps {
  open: boolean;
  onClose: () => void;
  companyId: string | null;
  shopId: string | null;
  /** When provided, the modal opens in edit mode for this fee ID. */
  feeId?: string | null;
}

type SectionId = "basicInfo" | "activityLogs";

// ── Internal: Toggle switch ───────────────────────────
function Toggle({
  value,
  onChange,
  disabled,
  label,
}: {
  value: boolean;
  onChange: () => void;
  disabled: boolean;
  label: string;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3">
      <button
        type="button"
        role="switch"
        aria-checked={value}
        onClick={onChange}
        disabled={disabled}
        className={[
          "relative inline-flex h-5 w-9 flex-shrink-0 rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2",
          value ? "bg-teal-600" : "bg-slate-300 dark:bg-slate-600",
          disabled ? "cursor-not-allowed opacity-50" : "",
        ].join(" ")}
      >
        <span
          className={[
            "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition-transform",
            value ? "translate-x-4" : "translate-x-0",
          ].join(" ")}
        />
      </button>
      <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{label}</span>
    </label>
  );
}

// ── Internal: Catalog item search combobox (fee association) ──────────────────
function CatalogItemSearchCombobox({
  disabled,
  companyId,
  shopId,
  summaryMode,
}: {
  disabled: boolean;
  companyId: string | null;
  shopId: string | null;
  /** "costPrice" for percent mode, "qty" for fixed mode */
  summaryMode: "costPrice" | "qty";
}) {
  const t = useTranslations("catalog");
  const { register, setValue, watch } = useFormContext<FeeCreateFormValues>();
  const catalogItemSearch = watch("catalogItemSearch") ?? "";
  const associatedItemTitle = watch("associatedItemTitle") ?? "";
  const associatedItemCost = watch("associatedItemCost") ?? 0;
  const associatedItemPrice = watch("associatedItemPrice") ?? 0;
  const defaultQty = watch("defaultQty") ?? 0;

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const debouncedSearch = useDebouncedValue(catalogItemSearch, 300);

  const searchQuery = { data: undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  const results: CatalogItem[] = searchQuery.data?.records ?? [];

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  function selectItem(item: CatalogItem) {
    setValue("associatedItemId", item._id, { shouldDirty: true });
    setValue("associatedItemTitle", item.title ?? "", { shouldDirty: true });
    setValue("associatedItemCost", item.cost ?? 0, { shouldDirty: true });
    setValue("associatedItemPrice", item.price ?? 0, { shouldDirty: true });
    setValue("catalogItemSearch", item.title ?? "", { shouldDirty: true });
    setOpen(false);
  }

  function clearSelection() {
    setValue("associatedItemId", "", { shouldDirty: true });
    setValue("associatedItemTitle", "", { shouldDirty: true });
    setValue("associatedItemCost", 0, { shouldDirty: true });
    setValue("associatedItemPrice", 0, { shouldDirty: true });
    setValue("catalogItemSearch", "", { shouldDirty: true });
  }

  const hasSelection = associatedItemTitle.length > 0;

  return (
    <div className="mt-3 space-y-2" ref={containerRef}>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          {...register("catalogItemSearch")}
          autoComplete="off"
          disabled={disabled}
          placeholder={t("feeCatalogItemSearch")}
          onFocus={() => {
            if (debouncedSearch.trim().length >= 1) setOpen(true);
          }}
          onChange={(e) => {
            setValue("catalogItemSearch", e.target.value, { shouldDirty: true });
            if (e.target.value.trim().length >= 1) setOpen(true);
            else setOpen(false);
            if (hasSelection && e.target.value !== associatedItemTitle) {
              clearSelection();
            }
          }}
          className="w-full rounded-md border border-teal-500 bg-white py-2 pl-9 pr-8 text-sm text-slate-700 placeholder-slate-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:border-teal-600 dark:bg-navy-800 dark:text-slate-200"
        />
        {hasSelection && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={clearSelection}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:text-slate-600"
            aria-label="Clear selection"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}

        {/* Dropdown results */}
        {open && debouncedSearch.trim().length >= 1 && (
          <div className="absolute z-50 mt-1 w-full overflow-hidden rounded-md border border-slate-200 bg-white shadow-lg dark:border-navy-600 dark:bg-navy-800">
            {searchQuery.isLoading ? (
              <div className="px-4 py-3 text-xs text-slate-400">{t("feeAssocSearching")}</div>
            ) : results.length === 0 ? (
              <div className="px-4 py-3 text-xs text-slate-400">{t("feeAssocNoResults")}</div>
            ) : (
              <ul className="max-h-52 divide-y divide-slate-100 overflow-y-auto dark:divide-navy-700">
                {results.map((item) => (
                  <li key={item._id}>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => selectItem(item)}
                      className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-navy-700"
                    >
                      {/* Item type icon */}
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded text-slate-400">
                        <Settings2 className="h-4 w-4" strokeWidth={1.5} />
                      </span>

                      {/* Name + description */}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-slate-800 dark:text-slate-200">
                          {item.title ?? item._id}
                        </span>
                        <span className="block truncate text-xs text-slate-400">
                          {item.description?.trim() || "No description"}
                        </span>
                      </span>

                      {/* Price + Cost */}
                      <span className="ml-2 shrink-0 text-right text-xs leading-5">
                        <span className="flex items-center justify-end gap-1 text-slate-600 dark:text-slate-300">
                          <span className="text-slate-400">Price:</span>
                          <span className="font-semibold tabular-nums">
                            ${(item.price ?? 0).toFixed(2)}
                          </span>
                        </span>
                        <span className="flex items-center justify-end gap-1 text-slate-600 dark:text-slate-300">
                          <span className="text-slate-400">Cost:</span>
                          <span className="font-semibold tabular-nums">
                            ${(item.cost ?? 0).toFixed(2)}
                          </span>
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Summary row — differs by mode */}
      {summaryMode === "costPrice" ? (
        <p className="text-sm text-slate-700 dark:text-slate-300">
          <span className="text-slate-500">{t("feeTotalItemCost")} : </span>
          <span className="font-semibold text-teal-700 dark:text-teal-400">
            ${associatedItemCost.toFixed(2)}
          </span>
          <span className="mx-2 text-slate-300">|</span>
          <span className="text-slate-500">{t("feeTotalItemPrice")} : </span>
          <span className="font-semibold text-teal-700 dark:text-teal-400">
            ${associatedItemPrice.toFixed(2)}
          </span>
        </p>
      ) : (
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          {t("feeTotalQty")} : <span className="font-normal">{associatedItemTitle ? defaultQty : 0}</span>
        </p>
      )}
    </div>
  );
}

// ── Internal: Tags dropdown ───────────────────────────
function FeeTagsDropdown({
  availableTags,
  disabled,
  companyId,
  shopId,
}: {
  availableTags: CatalogTagRecord[];
  disabled: boolean;
  companyId: string | null;
  shopId: string | null;
}) {
  const { control, setValue } = useFormContext<FeeCreateFormValues>();
  const tags = useWatch({ control, name: "tags" });
  const t = useTranslations("catalog");

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [addingNew, setAddingNew] = useState(false);
  const [newTagName, setNewTagName] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const newTagInputRef = useRef<HTMLInputElement>(null);

  const filtered = search
    ? availableTags.filter((tag) => tag.name.toLowerCase().includes(search.toLowerCase()))
    : availableTags;

  const createTagMutation = { mutate: (() => {}) as (...args: unknown[]) => void, mutateAsync: (async () => ({})) as (...args: unknown[]) => Promise<unknown>, isPending: false, isError: false, error: null, reset: () => {} };

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setAddingNew(false);
        setNewTagName("");
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    if (addingNew) newTagInputRef.current?.focus();
  }, [addingNew]);

  function toggleTag(tag: CatalogTagRecord) {
    const exists = tags.some((t) => t.id === tag._id);
    if (exists) {
      setValue(
        "tags",
        tags.filter((t) => t.id !== tag._id),
        { shouldDirty: true }
      );
    } else {
      setValue("tags", [...tags, { id: tag._id, name: tag.name }], { shouldDirty: true });
    }
  }

  function removeTag(id: string) {
    setValue(
      "tags",
      tags.filter((t) => t.id !== id),
      { shouldDirty: true }
    );
  }

  function handleAddNew() {
    if (newTagName.trim()) {
      createTagMutation.mutate(newTagName.trim());
    }
  }

  return (
    <div ref={containerRef} className="relative">
      {/* Trigger — div instead of button to allow chip-remove buttons inside */}
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => { if (!disabled) setOpen((v) => !v); }}
        onKeyDown={(e) => { if (!disabled && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); setOpen((v) => !v); } }}
        className={[
          "flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 transition-colors hover:border-slate-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:border-navy-600 dark:bg-navy-800 dark:text-slate-300",
          disabled ? "cursor-not-allowed opacity-50 pointer-events-none" : "",
        ].join(" ")}
      >
        <Tag className="h-4 w-4 shrink-0 text-slate-400" />
        {tags.length === 0 ? (
          <span className="text-slate-400">{t("feeSelectTags")}</span>
        ) : (
          <div className="flex flex-1 flex-wrap gap-1">
            {tags.map((tag) => (
              <span
                key={tag.id}
                className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-700 dark:bg-teal-900/30 dark:text-teal-300"
              >
                {tag.name}
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={(e) => {
                    e.stopPropagation();
                    removeTag(tag.id);
                  }}
                  className="ml-0.5 rounded-full hover:text-teal-900 dark:hover:text-teal-100"
                  aria-label={`Remove ${tag.name}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
        <ChevronDown
          className={`ml-auto h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </div>

      {/* Dropdown */}
      {open && (
        <div className="absolute z-50 mt-1 w-full rounded-md border border-slate-200 bg-white shadow-lg dark:border-navy-600 dark:bg-navy-800">
          {/* Search bar + New Tag button in same row */}
          <div className="border-b border-slate-100 p-2 dark:border-navy-700">
            {addingNew ? (
              <div className="flex items-center gap-2">
                <input
                  ref={newTagInputRef}
                  type="text"
                  value={newTagName}
                  onChange={(e) => setNewTagName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddNew();
                    if (e.key === "Escape") {
                      setAddingNew(false);
                      setNewTagName("");
                    }
                  }}
                  placeholder={t("feeNewTagPlaceholder")}
                  className="flex-1 rounded-md border border-slate-200 px-2 py-1.5 text-xs text-slate-800 focus:border-teal-600 focus:outline-none dark:border-navy-600 dark:bg-navy-700 dark:text-slate-200"
                />
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleAddNew}
                  disabled={!newTagName.trim() || createTagMutation.isPending}
                  className="rounded-md bg-teal-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-teal-700 disabled:opacity-50"
                >
                  {t("feeAddTagConfirm")}
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => { setAddingNew(false); setNewTagName(""); }}
                  className="rounded-md px-2 py-1.5 text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-navy-700"
                >
                  {t("feeAddTagCancel")}
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <div className="flex flex-1 items-center gap-2 rounded-md border border-slate-200 px-2 dark:border-navy-600">
                  <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={t("feeSearchTags")}
                    className="flex-1 bg-transparent py-1.5 text-xs text-slate-700 placeholder-slate-400 focus:outline-none dark:text-slate-200"
                  />
                </div>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setAddingNew(true)}
                  className="flex shrink-0 items-center gap-1 rounded-md border border-teal-200 bg-teal-50 px-2.5 py-1.5 text-xs font-medium text-teal-700 hover:bg-teal-100 dark:border-teal-800 dark:bg-teal-900/30 dark:text-teal-400 dark:hover:bg-teal-900/50"
                >
                  <Plus className="h-3 w-3" />
                  {t("feeAddNewTag")}
                </button>
              </div>
            )}
          </div>

          {/* Tag list */}
          <ul className="max-h-48 overflow-y-auto">
            {filtered.length === 0 ? (
              <li className="px-3 py-4 text-center text-xs text-slate-400">{t("feeNoTagsFound")}</li>
            ) : (
              filtered.map((tag) => {
                const selected = tags.some((t) => t.id === tag._id);
                return (
                  <li key={tag._id}>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => toggleTag(tag)}
                      className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-navy-700"
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          selected
                            ? "border-teal-600 bg-teal-600 text-white"
                            : "border-slate-300 dark:border-navy-500"
                        }`}
                      >
                        {selected && (
                          <svg viewBox="0 0 12 12" fill="none" className="h-2.5 w-2.5">
                            <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                      </span>
                      <span className="text-slate-700 dark:text-slate-200">{tag.name}</span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

// ── Internal: QBO select ──────────────────────────────
function QboSelect({
  options,
  disabled,
}: {
  options: Array<{ _id: string; title?: string }>;
  disabled: boolean;
}) {
  const { control } = useFormContext<FeeCreateFormValues>();
  return (
    <Controller
      control={control}
      name="qboItemRefId"
      render={({ field }) => (
        <div className="relative">
          <select
            {...field}
            disabled={disabled}
            className="w-full appearance-none rounded-md border border-slate-200 bg-white py-2 pl-3 pr-8 text-sm text-slate-700 focus:border-teal-600 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:border-navy-600 dark:bg-navy-800 dark:text-slate-200"
          >
            <option value="">—</option>
            {options.map((o) => (
              <option key={o._id} value={o._id}>
                {o.title ?? o._id}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        </div>
      )}
    />
  );
}

// ── Internal: Basic info tab form ─────────────────────
// File exceeds 200 lines because the form has many distinct sections that must
// share form context — splitting into more files would scatter the data flow.
function BasicInfoForm({
  disabled,
  initData,
  availableTags,
  companyId,
  shopId,
}: {
  disabled: boolean;
  initData: { qboItem?: Array<{ _id: string; title?: string }> } | undefined;
  availableTags: CatalogTagRecord[];
  companyId: string | null;
  shopId: string | null;
}) {
  const t = useTranslations("catalog");
  const { isActive: isLangActive } = useCatalogLanguages();
  const {
    register,
    control,
    setValue,
    formState: { errors },
  } = useFormContext<FeeCreateFormValues>();

  const feeValueType = useWatch({ control, name: "feeValueType" });
  const isPassThroughTax = useWatch({ control, name: "isPassThroughTax" });
  const associateWithItems = useWatch({ control, name: "associateWithItems" });
  const isTaxable = useWatch({ control, name: "isTaxable" });
  const commissionable = useWatch({ control, name: "commissionable" });
  const active = useWatch({ control, name: "active" });
  const displayDescOnOrder = useWatch({ control, name: "displayDescOnOrder" });
  const displayQtyPriceOnOrder = useWatch({ control, name: "displayQtyPriceOnOrder" });

  const qboOptions = initData?.qboItem ?? [];

  const textareaClass =
    "w-full resize-y rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-teal-600 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:border-navy-600 dark:bg-navy-800 dark:text-slate-200";

  return (
    <div className="divide-y divide-slate-100 dark:divide-navy-700">

      {/* Fee type toggle */}
      <div className="px-6 py-5">
        <div className="grid grid-cols-2 overflow-hidden rounded-lg border border-slate-200 dark:border-navy-600">
          {(["fixed", "percent"] as const).map((type) => {
            const isActive = feeValueType === type;
            const Icon = type === "fixed" ? DollarSign : Percent;
            return (
              <button
                key={type}
                type="button"
                disabled={disabled}
                onClick={() => setValue("feeValueType", type, { shouldDirty: true })}
                className={[
                  "flex items-center justify-center gap-2 py-3 text-sm font-semibold transition-colors",
                  isActive
                    ? "bg-slate-800 text-white dark:bg-slate-700"
                    : "bg-white text-slate-600 hover:bg-slate-50 dark:bg-navy-800 dark:text-slate-300 dark:hover:bg-navy-700",
                  disabled ? "cursor-not-allowed opacity-60" : "",
                ].join(" ")}
              >
                <Icon className="h-4 w-4" />
                {t(type === "fixed" ? "feeTypeFixed" : "feeTypePercentage")}
              </button>
            );
          })}
        </div>
      </div>

      {/* Passthrough tax */}
      <div className="px-6 py-4">
        <Toggle
          value={isPassThroughTax}
          onChange={() => setValue("isPassThroughTax", !isPassThroughTax, { shouldDirty: true })}
          disabled={disabled}
          label={t("feePassthroughTax")}
        />
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{t("feePassthroughTaxDesc")}</p>
      </div>

      {/* Associate items with fees */}
      <div className="px-6 py-4">
        {feeValueType === "fixed" ? (
          <>
            <Toggle
              value={associateWithItems}
              onChange={() => setValue("associateWithItems", !associateWithItems, { shouldDirty: true })}
              disabled={disabled}
              label={t("feeAssociateItems")}
            />
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              {t("feeAssociateItemsDesc")}
            </p>
            {associateWithItems && (
              <CatalogItemSearchCombobox
                disabled={disabled}
                companyId={companyId}
                shopId={shopId}
                summaryMode="qty"
              />
            )}
          </>
        ) : (
          <>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {t("feeAssociateItems")}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {t("feeAssociateItemsDescPercent")}
            </p>
            <CatalogItemSearchCombobox
              disabled={disabled}
              companyId={companyId}
              shopId={shopId}
              summaryMode="costPrice"
            />
          </>
        )}
      </div>

      {/* Basic info — fee names */}
      <div className="px-6 py-5">
        <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-200">{t("feeBasicInfo")}</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t("feeNameEN")} <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
                <DollarSign className="h-3.5 w-3.5 text-slate-400" />
              </span>
              <Input {...register("title")} disabled={disabled} placeholder={t("feeNameEN")} className="pl-8" aria-invalid={!!errors.title} />
            </div>
            {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
          </div>
          {isLangActive("fr") && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">{t("feeNameFR")}</label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
                  <DollarSign className="h-3.5 w-3.5 text-slate-400" />
                </span>
                <Input {...register("titleFR")} disabled={disabled} placeholder={t("feeNameFR")} className="pl-8" />
              </div>
            </div>
          )}
          {isLangActive("es") && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">{t("feeNameES")}</label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
                  <DollarSign className="h-3.5 w-3.5 text-slate-400" />
                </span>
                <Input {...register("titleES")} disabled={disabled} placeholder={t("feeNameES")} className="pl-8" />
              </div>
            </div>
          )}
        </div>

        {/* Pricing fields — differ by fee type */}
        <div className="mt-4 grid grid-cols-3 gap-4">
          {feeValueType === "fixed" ? (
            <>
              {/* Fixed: Cost | Price | Default qty */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t("feeCost")} <span className="text-red-500">*</span>
                </label>
                <Input
                  {...register("cost", { valueAsNumber: true })}
                  type="number" min={0} step="0.01"
                  disabled={disabled} placeholder="0"
                  aria-invalid={!!errors.cost}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t("feePrice")} <span className="text-red-500">*</span>
                </label>
                <Input
                  {...register("price", { valueAsNumber: true })}
                  type="number" min={0} step="0.01"
                  disabled={disabled} placeholder="0"
                  aria-invalid={!!errors.price}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t("feeDefaultQty")} <span className="text-red-500">*</span>
                </label>
                <Input
                  {...register("defaultQty", { valueAsNumber: true })}
                  type="number" min={0} step="1"
                  disabled={disabled} placeholder="1"
                />
              </div>
            </>
          ) : (
            <>
              {/* Percent: Percentage Cost | Percentage Price | QBO ref */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t("feePercentageCost")} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
                    <Percent className="h-3.5 w-3.5 text-slate-400" />
                  </span>
                  <Input
                    {...register("cost", { valueAsNumber: true })}
                    type="number" min={0} step="0.01"
                    disabled={disabled} placeholder="0"
                    className="pl-8"
                    aria-invalid={!!errors.cost}
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t("feePercentagePrice")} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
                    <Percent className="h-3.5 w-3.5 text-slate-400" />
                  </span>
                  <Input
                    {...register("price", { valueAsNumber: true })}
                    type="number" min={0} step="0.01"
                    disabled={disabled} placeholder="0"
                    className="pl-8"
                    aria-invalid={!!errors.price}
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">{t("feeQboRef")}</label>
                <QboSelect options={qboOptions} disabled={disabled} />
              </div>
            </>
          )}
        </div>

        {/* Fixed mode: Total cost | Total price | QBO ref (second row) */}
        {feeValueType === "fixed" && (
          <div className="mt-4 grid grid-cols-3 gap-4">
            <div>
              <label className="mb-1.5 block text-xs text-slate-500 dark:text-slate-400">{t("feeTotalCost")}</label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">$</span>
                <Input {...register("totalCost", { valueAsNumber: true })} type="number" min={0} step="0.01" disabled={disabled} placeholder="$0.00" className="pl-6" />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-slate-500 dark:text-slate-400">{t("feeTotalPrice")}</label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">$</span>
                <Input {...register("totalPrice", { valueAsNumber: true })} type="number" min={0} step="0.01" disabled={disabled} placeholder="$0.00" className="pl-6" />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">{t("feeQboRef")}</label>
              <QboSelect options={qboOptions} disabled={disabled} />
            </div>
          </div>
        )}
      </div>

      {/* Item classification */}
      <div className="px-6 py-5">
        <h3 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-slate-800 dark:text-slate-200">
          {t("feeItemClassification")}
          <span
            title={t("feeItemClassificationHint")}
            className="flex h-4 w-4 cursor-help items-center justify-center rounded-full bg-slate-200 text-xs text-slate-600 dark:bg-navy-600 dark:text-slate-300"
          >
            i
          </span>
        </h3>

        {/* Category search */}
        <div className="mb-3 relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            {...register("categorySearch")}
            disabled={disabled}
            placeholder={t("feeCategorySearch")}
            className="w-full rounded-md border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-700 placeholder-slate-400 focus:border-teal-600 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:border-navy-600 dark:bg-navy-800 dark:text-slate-200"
          />
        </div>

        {/* Category / Subcategory / Fee type dropdowns */}
        <div className="mb-3 grid grid-cols-3 gap-0 divide-x divide-slate-200 rounded-md border border-slate-200 dark:divide-navy-600 dark:border-navy-600">
          {(
            [
              { name: "standardCategory", placeholder: t("feeStandardCategory") },
              { name: "standardSubcategory", placeholder: t("feeStandardSubcategory") },
              { name: "standardFeeType", placeholder: t("feeStandardFeeType") },
            ] as const
          ).map(({ name, placeholder }) => (
            <div key={name} className="relative">
              <select
                {...register(name)}
                disabled={disabled}
                className="w-full appearance-none bg-white px-3 py-2.5 text-sm text-slate-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:bg-navy-800 dark:text-slate-400"
              >
                <option value="">{placeholder}</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>
          ))}
        </div>

        {/* Sales Code */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <input
              {...register("salesCode")}
              disabled={disabled}
              placeholder={t("feeSalesCode")}
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 placeholder-slate-400 focus:border-teal-600 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:border-navy-600 dark:bg-navy-800 dark:text-slate-200"
            />
          </div>
          <button
            type="button"
            disabled={disabled}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label={t("feeSalesCodeAdd")}
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* General settings */}
      <div className="px-6 py-5">
        <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-200">{t("feeGeneralSettings")}</h3>
        <div className="grid grid-cols-3 gap-x-6 gap-y-4">
          <Toggle value={isTaxable} onChange={() => setValue("isTaxable", !isTaxable, { shouldDirty: true })} disabled={disabled} label={t("feeTaxable")} />
          <Toggle value={displayQtyPriceOnOrder} onChange={() => setValue("displayQtyPriceOnOrder", !displayQtyPriceOnOrder, { shouldDirty: true })} disabled={disabled} label={t("feeDisplayQtyPrice")} />
          <Toggle value={commissionable} onChange={() => setValue("commissionable", !commissionable, { shouldDirty: true })} disabled={disabled} label={t("feeCommissionable")} />
          <Toggle value={active} onChange={() => setValue("active", !active, { shouldDirty: true })} disabled={disabled} label={t("feeActive")} />
          <Toggle value={displayDescOnOrder} onChange={() => setValue("displayDescOnOrder", !displayDescOnOrder, { shouldDirty: true })} disabled={disabled} label={t("feeDisplayDesc")} />
        </div>
      </div>

      {/* Descriptions */}
      <div className="px-6 py-5">
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">{t("feeDescEN")}</label>
            <textarea {...register("description")} disabled={disabled} rows={3} className={textareaClass} placeholder={t("feeDescEN")} />
          </div>
          {isLangActive("fr") && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">{t("feeDescFR")}</label>
              <textarea {...register("descriptionFR")} disabled={disabled} rows={3} className={textareaClass} placeholder={t("feeDescFR")} />
            </div>
          )}
          {isLangActive("es") && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">{t("feeDescES")}</label>
              <textarea {...register("descriptionES")} disabled={disabled} rows={3} className={textareaClass} placeholder={t("feeDescES")} />
            </div>
          )}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">{t("feeInternalNotes")}</label>
            <textarea {...register("internalNotes")} disabled={disabled} rows={3} className={textareaClass} placeholder={t("feeInternalNotes")} />
          </div>
        </div>
      </div>

      {/* Tags */}
      <div className="px-6 py-5">
        <h3 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-200">{t("feeTags")}</h3>
        <FeeTagsDropdown availableTags={availableTags} disabled={disabled} companyId={companyId} shopId={shopId} />
      </div>
    </div>
  );
}

// ── Component ─────────────────────────────────────────
// This component exceeds 200 lines because it owns the full create flow:
// modal lifecycle, init query, uniqueness debounce, mutation, form, and tabs.
export function FeeCreateModal({ open, onClose, companyId, shopId, feeId }: FeeCreateModalProps) {
  const t = useTranslations("catalog");
  const ready = companyId != null && shopId != null;
  const isEditMode = Boolean(feeId);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Partial<Record<SectionId, HTMLDivElement | null>>>({});
  const [activeSection, setActiveSection] = useState<SectionId>("basicInfo");

  const methods = useForm<FeeCreateFormValues>({
    resolver: zodResolver(feeCreateFormSchema),
    defaultValues: getFeeCreateDefaultValues(),
  });

  const {
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = methods;

  const titleValue = watch("title");
  const debouncedTitle = useDebouncedValue(titleValue, 400);

  // Reset form on open
  useEffect(() => {
    if (open && !isEditMode) {
      reset(getFeeCreateDefaultValues());
      setActiveSection("basicInfo");
    }
  }, [open, isEditMode, reset]);

  const initQuery = { data: undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  // Populate form when edit init data loads
  useEffect(() => {
    if (isEditMode && initQuery.data?.item) {
      reset(getFeeEditDefaultValues(initQuery.data.item));
      setActiveSection("basicInfo");
    }
  }, [isEditMode, initQuery.data?.item, reset]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || !open) return;
    const activeContainer = container;

    function updateActive() {
      const threshold = activeContainer.scrollTop + activeContainer.clientHeight * 0.35;
      let best: SectionId = "basicInfo";
      const ids: SectionId[] = ["basicInfo", "activityLogs"];
      for (const id of ids) {
        const element = sectionRefs.current[id];
        if (element && element.offsetTop <= threshold) best = id;
      }
      setActiveSection(best);
    }

    updateActive();
    activeContainer.addEventListener("scroll", updateActive, { passive: true });
    return () => activeContainer.removeEventListener("scroll", updateActive);
  }, [open]);

  const titleUniqueQuery = { data: undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  const tagsQuery = { data: undefined as CatalogTagRecord[] | undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  const saveMutation = { mutate: (() => {}) as (...args: unknown[]) => void, mutateAsync: (async () => ({})) as (...args: unknown[]) => Promise<unknown>, isPending: false, isError: false, error: null, reset: () => {} };

  const isTitleTaken = titleUniqueQuery.data === false;
  const availableTags = tagsQuery.data ?? [];
  const formDisabled = !ready || initQuery.isLoading || isSubmitting || saveMutation.isPending;

  const onSubmit = handleSubmit((values) => {
    if (isTitleTaken) return;
    saveMutation.mutate(values);
  });

  const sections: Array<{ id: SectionId; labelKey: string }> = [
    { id: "basicInfo", labelKey: "feeTabBasicInfo" },
    { id: "activityLogs", labelKey: "feeTabActivityLogs" },
  ];
  return (
    <FormProvider {...methods}>
      <CatalogItemDialogShell
        open={open}
        onClose={onClose}
        ariaLabelledBy="fee-modal-title"
        closeAriaLabel={t("close")}
        title={isEditMode ? t("feeModalTitleEdit") : t("feeModalTitle")}
        sections={sections.map((section) => ({ id: section.id, label: t(section.labelKey) }))}
        activeSectionId={activeSection}
        onSectionSelect={(id) => {
          const sectionId = id as SectionId;
          const element = sectionRefs.current[sectionId];
          if (element) element.scrollIntoView({ behavior: "smooth", block: "start" });
          setActiveSection(sectionId);
        }}
        body={
          <form onSubmit={(event) => void onSubmit(event)}>
            <div ref={scrollContainerRef} className="bg-white dark:bg-navy-800">
              {isTitleTaken && debouncedTitle.trim() ? (
                <div className="m-4 rounded-md border border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-700 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-400">
                  {t("feeTitleTaken")}
                </div>
              ) : null}

              <div
                ref={(el) => {
                  sectionRefs.current.basicInfo = el;
                }}
              >
                <BasicInfoForm
                  disabled={formDisabled}
                  initData={initQuery.data}
                  availableTags={availableTags}
                  companyId={companyId}
                  shopId={shopId}
                />
              </div>

              <div
                ref={(el) => {
                  sectionRefs.current.activityLogs = el;
                }}
                className="border-t border-slate-200 px-6 py-8 dark:border-navy-700"
              >
                <h3 className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {t("feeTabActivityLogs")}
                </h3>
                <div className="flex items-center justify-center p-6 text-sm text-slate-400">
                  {t("feeActivityLogsEmpty")}
                </div>
              </div>
            </div>
          </form>
        }
        footerRight={
          <>
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              {t("cancel")}
            </Button>
            <Button
              type="submit"
              variant="primary"
              onClick={(event) => {
                event.preventDefault();
                void onSubmit();
              }}
              disabled={formDisabled || isTitleTaken}
              loading={isSubmitting || saveMutation.isPending}
            >
              {isEditMode ? t("feeSaveChanges") : t("save")}
            </Button>
          </>
        }
      />
    </FormProvider>
  );
}
