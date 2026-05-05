"use client"; // Client: useFormContext, tag creation mutation

import { useEffect, useRef, useState } from "react";
import { useFormContext } from "react-hook-form";
import { useTranslations } from "next-intl";
import { ChevronDown, X } from "lucide-react";

import { useCatalogLanguages } from "@/features/catalog/lib/catalog-language-provider";

import type { DiscountCreateFormValues } from "@/features/catalog/lib/discount-create-schema";
import type { CatalogDiscountInitData, CatalogTagRecord } from "@/features/catalog/lib/catalog-api-types";

// ── Types ────────────────────────────────────────────
interface DiscountSettingsSectionProps {
  disabled: boolean;
  initData: CatalogDiscountInitData | undefined;
  availableTags: CatalogTagRecord[];
  /** Controls which settings are shown — Repair Order vs Service Level differ. */
  discountOn: "order" | "service";
  companyId: string | null;
  shopId: string | null;
  /** Allows the parent to attach scroll-spy refs to each internal sub-section. */
  onSectionRef?: (id: "settings" | "additional" | "tags", el: HTMLDivElement | null) => void;
}

// ── Internal helpers ─────────────────────────────────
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
        ].join(" ")}
      >
        <span
          className={[
            "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform",
            value ? "translate-x-4" : "translate-x-0",
          ].join(" ")}
        />
      </button>
      <span className="text-sm text-slate-800 dark:text-slate-200">{label}</span>
    </label>
  );
}

function TagsDropdown({
  availableTags,
  selected,
  onAdd,
  onRemove,
  onNewTag,
  disabled,
  placeholder,
}: {
  availableTags: CatalogTagRecord[];
  selected: Array<{ id: string; name: string }>;
  onAdd: (id: string, name: string) => void;
  onRemove: (id: string) => void;
  onNewTag: (name: string) => Promise<void>;
  disabled: boolean;
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [addingNew, setAddingNew] = useState(false);
  const [newTagName, setNewTagName] = useState("");
  const [creatingTag, setCreatingTag] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const newTagInputRef = useRef<HTMLInputElement>(null);

  const filtered = availableTags.filter((t) =>
    t.name.toLowerCase().includes(search.toLowerCase())
  );

  // Close on outside mousedown — this fires before click, so we never lose the click
  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
        setAddingNew(false);
        setNewTagName("");
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  function handleToggle() {
    if (disabled) return;
    setOpen((prev) => !prev);
    if (open) {
      setSearch("");
      setAddingNew(false);
      setNewTagName("");
    }
  }

  function handleOpenNewTag() {
    setAddingNew(true);
    setNewTagName("");
    setTimeout(() => newTagInputRef.current?.focus(), 30);
  }

  async function handleCreateTag() {
    const name = newTagName.trim();
    if (!name || creatingTag) return;
    setCreatingTag(true);
    try {
      await onNewTag(name);
      setNewTagName("");
      setAddingNew(false);
    } finally {
      setCreatingTag(false);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      {/* Trigger — shows chips when tags selected, placeholder when empty */}
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-expanded={open}
        onClick={disabled ? undefined : handleToggle}
        onKeyDown={(e) => { if (!disabled && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); handleToggle(); } }}
        className={[
          "flex min-h-10 w-full cursor-pointer flex-wrap items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 shadow-xs hover:border-slate-300 dark:border-navy-600 dark:bg-navy-800",
          disabled ? "cursor-not-allowed opacity-50" : "",
        ].join(" ")}
      >
        {selected.length === 0 ? (
          <span className="flex-1 text-sm text-slate-400">{placeholder}</span>
        ) : (
          selected.map((tag) => (
            <span
              key={tag.id}
              className="flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-700 dark:bg-teal-900/30 dark:text-teal-300"
            >
              {tag.name}
              <button
                type="button"
                disabled={disabled}
                onMouseDown={(e) => e.stopPropagation()} // prevent trigger toggle
                onClick={(e) => { e.stopPropagation(); onRemove(tag.id); }}
                aria-label={`Remove ${tag.name}`}
                className="rounded-full hover:text-teal-900 dark:hover:text-teal-100"
              >
                <X size={11} strokeWidth={2.5} />
              </button>
            </span>
          ))
        )}
        <ChevronDown
          size={16}
          strokeWidth={1.5}
          className={["ml-auto shrink-0 text-slate-400 transition-transform", open ? "rotate-180" : ""].join(" ")}
        />
      </div>

      {/* Dropdown panel */}
      {open && (
        <div className="absolute z-20 mt-1 w-full rounded-lg border border-slate-200 bg-white shadow-lg dark:border-navy-600 dark:bg-navy-800">
          {/* Search row + New Tag button */}
          <div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2 dark:border-navy-700">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tags…"
              className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
            />
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()} // prevent input blur
              onClick={handleOpenNewTag}
              className="shrink-0 rounded-full border border-teal-600 px-2.5 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-50 dark:border-teal-500 dark:text-teal-400 dark:hover:bg-teal-900/20"
            >
              + New Tag
            </button>
          </div>

          {/* Inline new tag input — appears when "+ New Tag" is clicked */}
          {addingNew && (
            <div className="flex items-center gap-2 border-b border-slate-100 bg-teal-50/40 px-3 py-2 dark:border-navy-700 dark:bg-teal-900/10">
              <input
                ref={newTagInputRef}
                type="text"
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") { e.preventDefault(); void handleCreateTag(); }
                  if (e.key === "Escape") { setAddingNew(false); setNewTagName(""); }
                }}
                placeholder="Tag name…"
                className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
              />
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => void handleCreateTag()}
                disabled={!newTagName.trim() || creatingTag}
                className="shrink-0 rounded-full bg-teal-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {creatingTag ? "Adding…" : "Add"}
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => { setAddingNew(false); setNewTagName(""); }}
                className="shrink-0 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                aria-label="Cancel"
              >
                <X size={14} strokeWidth={2} />
              </button>
            </div>
          )}

          {/* Tag grid */}
          <div className="max-h-52 overflow-y-auto p-2">
            {filtered.length === 0 ? (
              <p className="px-2 py-3 text-center text-xs text-slate-400">
                {search ? `No tags matching "${search}"` : "No tags available"}
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-1">
                {filtered.map((tag) => {
                  const isSelected = selected.some((s) => s.id === tag._id);
                  return (
                    <button
                      key={tag._id}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()} // prevent dropdown close
                      onClick={() => (isSelected ? onRemove(tag._id) : onAdd(tag._id, tag.name))}
                      title={tag.name}
                      className={[
                        "truncate rounded border px-2 py-1.5 text-left text-xs transition-colors",
                        isSelected
                          ? "border-teal-600 bg-teal-50 text-teal-700 dark:border-teal-500 dark:bg-teal-900/30 dark:text-teal-300"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-navy-600 dark:bg-navy-700 dark:text-slate-300",
                      ].join(" ")}
                    >
                      {tag.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

// ── Component ────────────────────────────────────────
export function DiscountSettingsSection({
  disabled,
  initData,
  availableTags,
  discountOn,
  companyId,
  shopId,
  onSectionRef,
}: DiscountSettingsSectionProps) {
  const t = useTranslations("catalog");
  const { isActive: isLangActive } = useCatalogLanguages();
  const { register, watch, setValue } = useFormContext<DiscountCreateFormValues>();
  const active = watch("active");
  const isTaxable = watch("isTaxable");
  const displayDescOnOrder = watch("displayDescOnOrder");
  const tags = watch("tags");

  const qboItems = initData?.qboItem as Array<{ _id: string; title?: string }> | undefined ?? [];
  const isServiceLevel = discountOn === "service";

  const createTagMutation = { mutate: (() => {}) as (...args: unknown[]) => void, mutateAsync: (async () => ({})) as (...args: unknown[]) => Promise<unknown>, isPending: false, isError: false, error: null, reset: () => {} };

  function addTag(id: string, name: string) {
    setValue("tags", [...tags, { id, name }], { shouldDirty: true });
  }
  function removeTag(id: string) {
    setValue("tags", tags.filter((t) => t.id !== id), { shouldDirty: true });
  }

  return (
    <>
      {/* Discount Settings — fields differ between Repair Order and Service Level */}
      <section
        ref={(el) => onSectionRef?.("settings", el as HTMLDivElement | null)}
        data-section-id="settings"
        aria-labelledby="section-settings-heading"
        className="border-b border-slate-100 px-6 py-5 dark:border-navy-700"
      >
        <h3 id="section-settings-heading" className="mb-3 text-base font-semibold text-slate-900 dark:text-slate-100">
          {t("discountSectionSettings")}
        </h3>

        <div className="space-y-3">
          <Toggle
            value={active}
            onChange={() => setValue("active", !active, { shouldDirty: true })}
            disabled={disabled}
            label={t("discountCreateActiveLabel")}
          />

          {/* Taxable only shown for Service Level discounts */}
          {isServiceLevel ? (
            <Toggle
              value={isTaxable}
              onChange={() => setValue("isTaxable", !isTaxable, { shouldDirty: true })}
              disabled={disabled}
              label={t("discountTaxableLabel")}
            />
          ) : null}

          <Toggle
            value={displayDescOnOrder}
            onChange={() => setValue("displayDescOnOrder", !displayDescOnOrder, { shouldDirty: true })}
            disabled={disabled}
            label={t("discountDisplayDescOnOrderLabel")}
          />

          {qboItems.length > 0 ? (
            <div>
              <label htmlFor="discount-create-qbo-ref" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                {t("discountQboItemRefLabel")}
              </label>
              <select
                id="discount-create-qbo-ref"
                {...register("qboItemRefId")}
                disabled={disabled}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-xs dark:border-navy-600 dark:bg-navy-500 dark:text-slate-100"
              >
                <option value="">{t("discountQboItemRefPlaceholder")}</option>
                {qboItems.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.title}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
        </div>
      </section>

      {/* Additional Details */}
      <section
        ref={(el) => onSectionRef?.("additional", el as HTMLDivElement | null)}
        data-section-id="additional"
        aria-labelledby="section-additional-heading"
        className="border-b border-slate-100 px-6 py-5 dark:border-navy-700"
      >
        <h3 id="section-additional-heading" className="mb-3 text-base font-semibold text-slate-900 dark:text-slate-100">
          {t("discountSectionAdditional")}
        </h3>
        <div className="space-y-4">
          <div>
            <label htmlFor="discount-create-desc-en" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              {t("discountDescriptionENLabel")}
            </label>
            <textarea
              id="discount-create-desc-en"
              {...register("description")}
              rows={3}
              disabled={disabled}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 dark:border-navy-600 dark:bg-navy-800 dark:text-slate-100"
              placeholder={t("discountDescriptionENPlaceholder")}
            />
          </div>
          {isLangActive("fr") && (
            <div>
              <label htmlFor="discount-create-desc-fr" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                {t("discountDescriptionFRLabel")}
              </label>
              <textarea
                id="discount-create-desc-fr"
                {...register("descriptionFR")}
                rows={3}
                disabled={disabled}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 dark:border-navy-600 dark:bg-navy-800 dark:text-slate-100"
                placeholder={t("discountDescriptionFRPlaceholder")}
              />
            </div>
          )}
          {isLangActive("es") && (
            <div>
              <label htmlFor="discount-create-desc-es" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                {t("discountDescriptionESLabel")}
              </label>
              <textarea
                id="discount-create-desc-es"
                {...register("descriptionES")}
                rows={3}
                disabled={disabled}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 dark:border-navy-600 dark:bg-navy-800 dark:text-slate-100"
              />
            </div>
          )}
          <div>
            <label htmlFor="discount-create-internal-notes" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              {t("discountInternalNotesLabel")}
            </label>
            <textarea
              id="discount-create-internal-notes"
              {...register("internalNotes")}
              rows={3}
              disabled={disabled}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 dark:border-navy-600 dark:bg-navy-800 dark:text-slate-100"
              placeholder={t("discountInternalNotesPlaceholder")}
            />
          </div>
        </div>
      </section>

      {/* Tags — dropdown select with chip removal */}
      <section
        ref={(el) => onSectionRef?.("tags", el as HTMLDivElement | null)}
        data-section-id="tags"
        aria-labelledby="section-tags-heading"
        className="px-6 py-5"
      >
        <h3 id="section-tags-heading" className="mb-3 text-base font-semibold text-slate-900 dark:text-slate-100">
          {t("discountSectionTags")}
        </h3>
        <TagsDropdown
          availableTags={availableTags}
          selected={tags}
          onAdd={addTag}
          onRemove={removeTag}
          onNewTag={async (name) => {
            await createTagMutation.mutateAsync(name);
          }}
          disabled={disabled}
          placeholder={t("discountTagsPlaceholder")}
        />
      </section>
    </>
  );
}
