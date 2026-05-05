"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  ChevronDown,
  Filter,
  Plus,
  Search,
  Tag,
  Ticket,
  X,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/cn";

import { CATALOG_DISCOUNT_ON_QUERY_VALUES } from "@/features/catalog/lib/discount-filter-options";
import type { CatalogDiscountTypeToggle } from "@/features/catalog/lib/discount-filter-options";
import type { CatalogDiscountListScope } from "@/features/catalog/lib/discount-list-scope";

const CATALOG_TAG_QUERY = {
  limit: 500,
  page: 1,
  sortOrder: -1 as const,
  type: "catalog",
  search: "",
};

type MenuId = "tags" | "appliedOn" | "discountType" | "scope" | "more" | null;

export interface DiscountCatalogToolbarProps {
  companyId: string | null;
  shopId: string | null;
  locationLoading: boolean;
  disabled?: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  discountListScope: CatalogDiscountListScope;
  onDiscountListScopeChange: (value: CatalogDiscountListScope) => void;
  onAddDiscount: () => void;
  discountOn: string;
  onDiscountOnChange: (value: string) => void;
  discountTypeSelections: CatalogDiscountTypeToggle[];
  onDiscountTypeToggle: (key: CatalogDiscountTypeToggle, selected: boolean) => void;
  categoryId: string;
  onCategoryIdChange: (value: string) => void;
  selectedTagIds: string[];
  onToggleTag: (tagId: string, selected: boolean) => void;
  onResetDiscountFilters: () => void;
}

function useCloseOnEscape(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
}

function FilterChip({
  label,
  onRemove,
  removeAria,
}: {
  label: string;
  onRemove: () => void;
  removeAria: string;
}) {
  return (
    <span className="brand-neutral inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-teal-100 px-3 text-sm font-medium text-teal-900 dark:bg-teal-900/40 dark:text-teal-100">
      <Filter className="h-3.5 w-3.5 opacity-70" strokeWidth={1.5} aria-hidden />
      {label}
      <button
        type="button"
        className="rounded-full p-0.5 hover:bg-teal-200/80 dark:hover:bg-teal-800/60"
        aria-label={removeAria}
        onClick={onRemove}
      >
        <X className="h-3.5 w-3.5" strokeWidth={1.5} />
      </button>
    </span>
  );
}

export const DiscountCatalogToolbar = ({
  companyId,
  shopId,
  locationLoading,
  disabled,
  search,
  onSearchChange,
  discountListScope,
  onDiscountListScopeChange,
  onAddDiscount,
  discountOn,
  onDiscountOnChange,
  discountTypeSelections,
  onDiscountTypeToggle,
  categoryId,
  onCategoryIdChange,
  selectedTagIds,
  onToggleTag,
  onResetDiscountFilters,
}: DiscountCatalogToolbarProps) => {
  const t = useTranslations("catalog");
  const [openMenu, setOpenMenu] = useState<MenuId>(null);
  const [tagSearch, setTagSearch] = useState("");

  const closeMenus = useCallback(() => {
    setOpenMenu(null);
    setTagSearch("");
  }, []);
  useCloseOnEscape(openMenu != null, closeMenus);

  const ready = !locationLoading && shopId != null;

  const codeMasterQuery = { data: undefined as { categories?: Array<{ _id: string; categoryName?: string; categoryId?: string }> } | undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  const tagsQuery = { data: undefined as Array<{ _id: string; name: string }> | undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  const categories = codeMasterQuery.data?.categories ?? [];
  const tags = tagsQuery.data ?? [];
  const filteredTags = tagSearch.trim()
    ? tags.filter((t) => t.name.toLowerCase().includes(tagSearch.toLowerCase()))
    : tags;

  const menuBtn =
    "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-teal-950 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-[#243044] dark:bg-[#111827] dark:text-teal-100 dark:hover:bg-[#1A2234]";

  const menuBtnActive = "bg-slate-100 dark:bg-slate-800/80";

  const selectedTagsCount = selectedTagIds.length;
  const hasDiscountTypeFilter = discountTypeSelections.length > 0;

  const hasChips =
    discountListScope !== "all" ||
    discountTypeSelections.includes("percentage") ||
    discountTypeSelections.includes("value") ||
    selectedTagIds.length > 0;

  return (
    <div
      className={cn(
        "relative border-b border-slate-100 px-4 py-4 dark:border-[#243044]",
        /* Stack above the catalog table so absolutely positioned menus are not painted underneath. */
        openMenu != null && "z-20"
      )}
    >
      {openMenu ? (
        <button
          type="button"
          className="fixed inset-0 z-30 cursor-default bg-black/10 dark:bg-black/30"
          aria-hidden
          onClick={closeMenus}
        />
      ) : null}

      {/*
        Must stack above the fixed backdrop (z-30); otherwise the backdrop paints on top of this
        sibling and steals every click — menus never open (e.g. All discounts, Discount type).
      */}
      <div className="relative z-50">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-3">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            strokeWidth={1.5}
            aria-hidden
          />
          <label htmlFor="discount-toolbar-search" className="sr-only">
            {t("discountSearchLabel")}
          </label>
          <input
            id="discount-toolbar-search"
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            disabled={disabled}
            placeholder={t("discountSearchPlaceholder")}
            className="h-8 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30 disabled:opacity-50 dark:border-[#243044] dark:bg-[#111827] dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
          <div className="relative z-50">
            <button
              type="button"
              className={cn(menuBtn, "px-2.5", openMenu === "more" && menuBtnActive)}
              disabled={disabled}
              aria-label={t("discountFilterMoreAria")}
              aria-expanded={openMenu === "more"}
              onClick={() => setOpenMenu((m) => (m === "more" ? null : "more"))}
            >
              <Filter className="h-3.5 w-3.5 text-teal-800 dark:text-teal-300" strokeWidth={1.5} />
            </button>
            {openMenu === "more" ? (
              <div
                role="dialog"
                aria-label={t("discountFilterMoreAria")}
                className="absolute right-0 top-full z-50 mt-1 w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-xl dark:border-[#243044] dark:bg-[#111827]"
              >
                <p className="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t("filterDiscountCategory")}
                </p>
                <select
                  className="mb-3 w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm dark:border-[#243044] dark:bg-[#111827] dark:text-slate-100"
                  value={categoryId}
                  onChange={(e) => onCategoryIdChange(e.target.value)}
                  disabled={disabled || codeMasterQuery.isFetching}
                >
                  <option value="">{t("filterAllCategories")}</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.categoryName?.trim() || c.categoryId || c._id}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="w-full rounded-lg border border-slate-200 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-[#243044] dark:text-slate-200 dark:hover:bg-[#1A2234]"
                  onClick={() => {
                    onResetDiscountFilters();
                    closeMenus();
                  }}
                >
                  {t("discountResetFilters")}
                </button>
              </div>
            ) : null}
          </div>

          <div className="relative z-50">
            <button
              type="button"
              className={cn(menuBtn, openMenu === "tags" && menuBtnActive)}
              disabled={disabled}
              aria-expanded={openMenu === "tags"}
              aria-haspopup="listbox"
              onClick={() => setOpenMenu((m) => (m === "tags" ? null : "tags"))}
            >
              <Tag className="h-3.5 w-3.5 text-teal-800 dark:text-teal-300" strokeWidth={1.5} />
              {t("toolbarTags")}
              {selectedTagsCount > 0 ? (
                <span className="rounded-full bg-teal-100 px-1.5 text-xs font-semibold text-teal-900 dark:bg-teal-900/50 dark:text-teal-200">
                  {selectedTagsCount}
                </span>
              ) : null}
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.5} />
            </button>
            {openMenu === "tags" ? (
              <div
                className="absolute right-0 top-full z-50 mt-1 w-72 rounded-xl border border-slate-200 bg-white shadow-xl dark:border-[#243044] dark:bg-[#111827]"
                role="listbox"
              >
                {/* Search */}
                <div className="border-b border-slate-100 px-3 py-2 dark:border-[#243044]">
                  <input
                    type="text"
                    value={tagSearch}
                    onChange={(e) => setTagSearch(e.target.value)}
                    placeholder={t("discountTagsSearchPlaceholder")}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none dark:border-[#243044] dark:bg-[#1A2234] dark:text-slate-100"
                    autoFocus
                  />
                </div>
                {/* Select all / Clear row */}
                {tags.length > 0 && (
                  <div className="flex items-center gap-3 border-b border-slate-100 px-3 py-1.5 dark:border-[#243044]">
                    <button
                      type="button"
                      className="text-xs font-medium text-teal-700 hover:underline dark:text-teal-400"
                      onClick={() => filteredTags.forEach((tag) => { if (!selectedTagIds.includes(tag._id)) onToggleTag(tag._id, true); })}
                    >
                      {t("selectAllTags")} {filteredTags.length}
                    </button>
                    <span className="text-slate-300 dark:text-slate-600">·</span>
                    <button
                      type="button"
                      className="text-xs font-medium text-slate-500 hover:underline dark:text-slate-400"
                      onClick={() => selectedTagIds.forEach((id) => onToggleTag(id, false))}
                    >
                      {t("clearTagSelection")}
                    </button>
                  </div>
                )}
                {/* Tag list */}
                <div className="max-h-56 overflow-y-auto py-1">
                  {tagsQuery.isError ? (
                    <p className="px-3 py-2 text-xs text-amber-700 dark:text-amber-300">{t("tagsLoadHint")}</p>
                  ) : filteredTags.length === 0 ? (
                    <p className="px-3 py-2 text-xs text-slate-500">{tagSearch ? `No tags matching "${tagSearch}"` : t("noTagsForCatalog")}</p>
                  ) : (
                    filteredTags.map((tag) => {
                      const checked = selectedTagIds.includes(tag._id);
                      return (
                        <label
                          key={tag._id}
                          className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm text-teal-950 hover:bg-slate-50 dark:text-teal-100 dark:hover:bg-[#1A2234]"
                        >
                          <input
                            type="checkbox"
                            className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-600"
                            checked={checked}
                            disabled={disabled}
                            onChange={(e) => onToggleTag(tag._id, e.target.checked)}
                          />
                          <span className="truncate">{tag.name}</span>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>
            ) : null}
          </div>

          <div className="relative z-50">
            <button
              type="button"
              className={cn(menuBtn, openMenu === "appliedOn" && menuBtnActive)}
              disabled={disabled}
              aria-expanded={openMenu === "appliedOn"}
              onClick={() => setOpenMenu((m) => (m === "appliedOn" ? null : "appliedOn"))}
            >
              <CalendarDays className="h-3.5 w-3.5 text-teal-800 dark:text-teal-300" strokeWidth={1.5} />
              {t("toolbarAppliedOn")}
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.5} />
            </button>
            {openMenu === "appliedOn" ? (
              <div className="absolute right-0 top-full z-50 mt-1 w-56 rounded-xl border border-slate-200 bg-white py-1 shadow-xl dark:border-[#243044] dark:bg-[#111827]">
                {CATALOG_DISCOUNT_ON_QUERY_VALUES.map((v) => (
                  <button
                    key={v}
                    type="button"
                    className={cn(
                      "flex w-full px-3 py-2 text-left text-sm text-teal-950 hover:bg-slate-50 dark:text-teal-100 dark:hover:bg-[#1A2234]",
                      discountOn === v && "bg-teal-50 font-medium text-teal-900 dark:bg-teal-950/50 dark:text-teal-100"
                    )}
                    onClick={() => {
                      onDiscountOnChange(v);
                      closeMenus();
                    }}
                  >
                    {t(`discountOnOption_${v}`)}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="relative z-50">
            <button
              type="button"
              className={cn(
                menuBtn,
                (openMenu === "discountType" || hasDiscountTypeFilter) && menuBtnActive
              )}
              disabled={disabled}
              aria-expanded={openMenu === "discountType"}
              aria-haspopup="dialog"
              onClick={() => setOpenMenu((m) => (m === "discountType" ? null : "discountType"))}
            >
              <Ticket className="h-3.5 w-3.5 text-teal-800 dark:text-teal-300" strokeWidth={1.5} />
              {t("toolbarDiscountType")}
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.5} />
            </button>
            {openMenu === "discountType" ? (
              <div
                role="dialog"
                aria-label={t("toolbarDiscountType")}
                className="absolute right-0 top-full z-50 mt-2 w-56 rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-[#243044] dark:bg-[#111827]"
              >
                <label className="flex cursor-pointer items-center gap-3 border-b border-slate-100 px-3 py-3 text-sm font-medium text-teal-950 dark:border-[#243044] dark:text-teal-100">
                  <input
                    type="checkbox"
                    className="h-4 w-4 shrink-0 rounded border-slate-300 text-teal-600 focus:ring-teal-600"
                    checked={discountTypeSelections.includes("percentage")}
                    disabled={disabled}
                    onChange={(e) => onDiscountTypeToggle("percentage", e.target.checked)}
                  />
                  {t("discountTypeRow_percentage")}
                </label>
                <label className="flex cursor-pointer items-center gap-3 px-3 py-3 text-sm font-medium text-teal-950 dark:text-teal-100">
                  <input
                    type="checkbox"
                    className="h-4 w-4 shrink-0 rounded border-slate-300 text-teal-600 focus:ring-teal-600"
                    checked={discountTypeSelections.includes("value")}
                    disabled={disabled}
                    onChange={(e) => onDiscountTypeToggle("value", e.target.checked)}
                  />
                  {t("discountTypeRow_value")}
                </label>
              </div>
            ) : null}
          </div>

          <div className="relative z-50">
            <button
              type="button"
              className={cn(menuBtn, (openMenu === "scope" || discountListScope !== "all") && menuBtnActive)}
              disabled={disabled}
              aria-expanded={openMenu === "scope"}
              onClick={() => setOpenMenu((m) => (m === "scope" ? null : "scope"))}
            >
              <Filter className="h-3.5 w-3.5 text-teal-800 dark:text-teal-300" strokeWidth={1.5} />
              {t("toolbarAllDiscounts")}
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.5} />
            </button>
            {openMenu === "scope" ? (
              <div className="absolute right-0 top-full z-50 mt-1 w-56 rounded-xl border border-slate-200 bg-white py-1 shadow-xl dark:border-[#243044] dark:bg-[#111827]">
                <button
                  type="button"
                  className={cn(
                    "flex w-full px-3 py-2 text-left text-sm text-teal-950 hover:bg-slate-50 dark:text-teal-100 dark:hover:bg-[#1A2234]",
                    discountListScope === "all" && "bg-teal-50 font-medium dark:bg-teal-950/40"
                  )}
                  onClick={() => {
                    onDiscountListScopeChange("all");
                    closeMenus();
                  }}
                >
                  {t("toolbarAllDiscounts")}
                </button>
                <button
                  type="button"
                  className={cn(
                    "flex w-full px-3 py-2 text-left text-sm text-teal-950 hover:bg-slate-50 dark:text-teal-100 dark:hover:bg-[#1A2234]",
                    discountListScope === "active" && "bg-teal-50 font-medium dark:bg-teal-950/40"
                  )}
                  onClick={() => {
                    onDiscountListScopeChange("active");
                    closeMenus();
                  }}
                >
                  {t("toolbarActiveOnlyOption")}
                </button>
                <button
                  type="button"
                  className={cn(
                    "flex w-full px-3 py-2 text-left text-sm text-teal-950 hover:bg-slate-50 dark:text-teal-100 dark:hover:bg-[#1A2234]",
                    discountListScope === "inactive" && "bg-teal-50 font-medium dark:bg-teal-950/40"
                  )}
                  onClick={() => {
                    onDiscountListScopeChange("inactive");
                    closeMenus();
                  }}
                >
                  {t("toolbarInactiveOnlyOption")}
                </button>
              </div>
            ) : null}
          </div>

          <Button
            type="button"
            variant="primary"
            size="sm"
            force3d
            data-testid="discount-add-button"
            className="gap-1.5"
            onClick={onAddDiscount}
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
            {t("discountAddButton")}
          </Button>
        </div>
      </div>

      {hasChips ? (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-50 pt-3 dark:border-[#243044]/80">
          {discountListScope === "active" ? (
            <FilterChip
              label={t("discountActiveChip")}
              removeAria={t("discountRemoveActiveFilter")}
              onRemove={() => onDiscountListScopeChange("all")}
            />
          ) : null}
          {discountListScope === "inactive" ? (
            <FilterChip
              label={t("discountInactiveChip")}
              removeAria={t("discountRemoveInactiveFilter")}
              onRemove={() => onDiscountListScopeChange("all")}
            />
          ) : null}
          {discountTypeSelections.includes("percentage") ? (
            <FilterChip
              label={t("discountTypeRow_percentage")}
              removeAria={t("discountRemoveTypePercentage")}
              onRemove={() => onDiscountTypeToggle("percentage", false)}
            />
          ) : null}
          {discountTypeSelections.includes("value") ? (
            <FilterChip
              label={t("discountTypeRow_value")}
              removeAria={t("discountRemoveTypeDollar")}
              onRemove={() => onDiscountTypeToggle("value", false)}
            />
          ) : null}
          {selectedTagIds.map((tagId) => {
            const tag = tags.find((t) => t._id === tagId);
            if (!tag) return null;
            return (
              <FilterChip
                key={tagId}
                label={tag.name}
                removeAria={`Remove tag filter: ${tag.name}`}
                onRemove={() => onToggleTag(tagId, false)}
              />
            );
          })}
        </div>
      ) : null}
      </div>
    </div>
  );
};
