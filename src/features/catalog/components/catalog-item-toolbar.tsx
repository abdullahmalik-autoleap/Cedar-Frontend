"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Car, ChevronDown, Filter, Search, Tag, X } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/cn";

import type { CatalogDiscountListScope } from "@/features/catalog/lib/discount-list-scope";
import { useCatalogLanguages, type CatalogLanguage } from "@/features/catalog/lib/catalog-language-provider";

const CATALOG_TAG_QUERY = {
  limit: 500,
  page: 1,
  sortOrder: -1 as const,
  type: "catalog",
  search: "",
};

type MenuId = "tags" | "vehicle" | "status" | null;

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

export type CatalogItemToolbarVariant =
  | "labor"
  | "parts"
  | "tires"
  | "tireStorage"
  | "fees"
  | "flatRate"
  | "cannedServices";

export interface CatalogItemToolbarProps {
  variant: CatalogItemToolbarVariant;
  companyId: string | null;
  shopId: string | null;
  locationLoading: boolean;
  disabled?: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  selectedTagIds: string[];
  onToggleTag: (tagId: string, selected: boolean) => void;
  /** Labor / Parts: single-select status menu. */
  statusScope?: CatalogDiscountListScope;
  onStatusScopeChange?: (value: CatalogDiscountListScope) => void;
  /** Checkbox status tabs (tires, tire storage, fees, flat rate, canned services): Active + Inactive in status menu. */
  includeActive?: boolean;
  includeInactive?: boolean;
  onIncludeActiveChange?: (value: boolean) => void;
  onIncludeInactiveChange?: (value: boolean) => void;
  partMotorFilter?: "all" | "motor";
  onPartMotorFilterChange?: (value: "all" | "motor") => void;
  showMissingFrenchOnly?: boolean;
  onShowMissingFrenchOnlyChange?: (value: boolean) => void;
  onAddItem: () => void;
}

const LANG_LABELS: Record<CatalogLanguage, string> = { en: "EN", fr: "FR", es: "ES" };

export function CatalogItemToolbar({
  variant,
  companyId,
  shopId,
  locationLoading,
  disabled,
  search,
  onSearchChange,
  selectedTagIds,
  onToggleTag,
  statusScope,
  onStatusScopeChange,
  includeActive = true,
  includeInactive = true,
  onIncludeActiveChange,
  onIncludeInactiveChange,
  partMotorFilter = "all",
  onPartMotorFilterChange,
  showMissingFrenchOnly = false,
  onShowMissingFrenchOnlyChange,
  onAddItem,
}: CatalogItemToolbarProps) {
  const t = useTranslations("catalog");
  const { enabledLanguages, activeLanguages, toggle: toggleLanguage, isActive } = useCatalogLanguages();
  const [openMenu, setOpenMenu] = useState<MenuId>(null);
  const [tagSearch, setTagSearch] = useState("");

  const closeMenus = useCallback(() => {
    setOpenMenu(null);
    setTagSearch("");
  }, []);
  useCloseOnEscape(openMenu != null, closeMenus);

  const ready = !locationLoading && shopId != null;

  const tagsQuery = { data: undefined as Array<{ _id: string; name: string }> | undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };
  const tags = tagsQuery.data ?? [];
  const selectedTagsCount = selectedTagIds.length;

  const isCheckboxStatus =
    variant === "tires" ||
    variant === "tireStorage" ||
    variant === "fees" ||
    variant === "flatRate" ||
    variant === "cannedServices";
  const showTags = variant !== "tireStorage" && variant !== "flatRate";
  const showVehicle = (variant === "parts" || variant === "tires") && onPartMotorFilterChange != null;
  const supportsFrenchTranslationFilter = variant === "labor" || variant === "parts" || variant === "tires";

  const menuBtn =
    "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-teal-950 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-[#243044] dark:bg-[#111827] dark:text-teal-100 dark:hover:bg-[#1A2234]";

  const menuBtnActive = "bg-slate-100 dark:bg-slate-800/80";

  const { searchPlaceholder, addLabel, allStatusLabel, addTestId } = useMemo(() => {
    switch (variant) {
      case "labor":
        return {
          searchPlaceholder: t("searchLaborPlaceholder"),
          addLabel: t("toolbarAddLabor"),
          allStatusLabel: t("toolbarAllLabors"),
          addTestId: "catalog-add-labor",
        };
      case "parts":
        return {
          searchPlaceholder: t("searchPartPlaceholder"),
          addLabel: t("toolbarAddPart"),
          allStatusLabel: t("toolbarAllParts"),
          addTestId: "catalog-add-part",
        };
      case "tires":
        return {
          searchPlaceholder: t("searchTirePlaceholder"),
          addLabel: t("toolbarAddTire"),
          allStatusLabel: t("toolbarAllTires"),
          addTestId: "catalog-add-tire",
        };
      case "tireStorage":
        return {
          searchPlaceholder: t("searchTireStoragePlaceholder"),
          addLabel: t("toolbarAddTireStorage"),
          allStatusLabel: t("toolbarAllTireStorage"),
          addTestId: "catalog-add-tire-storage",
        };
      case "fees":
        return {
          searchPlaceholder: t("searchFeesPlaceholder"),
          addLabel: t("toolbarAddFees"),
          allStatusLabel: t("toolbarAllFees"),
          addTestId: "catalog-add-fees",
        };
      case "flatRate":
        return {
          searchPlaceholder: t("searchFlatRatePlaceholder"),
          addLabel: t("toolbarAddFlatRateItem"),
          allStatusLabel: t("toolbarAllFlatRates"),
          addTestId: "catalog-add-flat-rate",
        };
      case "cannedServices":
        return {
          searchPlaceholder: t("searchCannedServicePlaceholder"),
          addLabel: t("toolbarAddCannedService"),
          allStatusLabel: t("toolbarAllServices"),
          addTestId: "catalog-add-canned-service",
        };
    }
  }, [variant, t]);

  const searchId = `catalog-item-toolbar-search-${variant}`;

  const scopeStatusMenuLabel =
    statusScope === "all"
      ? allStatusLabel
      : statusScope === "active"
        ? t("toolbarActiveOnlyOption")
        : t("toolbarInactiveOnlyOption");

  const checkboxStatusButtonLabel = (() => {
    if (includeActive && includeInactive) return allStatusLabel;
    if (includeActive && !includeInactive) return t("toolbarActiveOnlyOption");
    if (!includeActive && includeInactive) return t("toolbarInactiveOnlyOption");
    return allStatusLabel;
  })();

  const statusButtonLabel = isCheckboxStatus ? checkboxStatusButtonLabel : scopeStatusMenuLabel;

  const statusFilterActive = isCheckboxStatus
    ? !(includeActive && includeInactive)
    : statusScope !== "all";

  return (
    <div
      className={cn(
        "relative border-b border-slate-100 px-4 py-4 dark:border-[#243044]",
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

      <div className="relative z-50">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-3">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              strokeWidth={1.5}
              aria-hidden
            />
            <label htmlFor={searchId} className="sr-only">
              {searchPlaceholder}
            </label>
            <input
              id={searchId}
              type="search"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              disabled={disabled}
              placeholder={searchPlaceholder}
              className="h-8 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30 disabled:opacity-50 dark:border-[#243044] dark:bg-[#111827] dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:justify-end">
            {showTags ? (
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
                    {tagsQuery.isError ? (
                      <p className="px-3 py-2 text-xs text-amber-700 dark:text-amber-300">{t("tagsLoadHint")}</p>
                    ) : (
                      <>
                        {/* Select all / Clear row */}
                        <div className="flex items-center gap-1 border-b border-slate-100 px-3 py-2.5 dark:border-[#243044]">
                          <button
                            type="button"
                            className="text-sm font-medium text-teal-700 hover:text-teal-900 dark:text-teal-400 dark:hover:text-teal-200"
                            onClick={() => tags.forEach((tag) => !selectedTagIds.includes(tag._id) && onToggleTag(tag._id, true))}
                          >
                            {t("toolbarTagsSelectAll")} {tags.length}
                          </button>
                          <span className="text-sm text-slate-400"> - </span>
                          <button
                            type="button"
                            className="text-sm font-medium text-teal-700 hover:text-teal-900 dark:text-teal-400 dark:hover:text-teal-200"
                            onClick={() => tags.forEach((tag) => selectedTagIds.includes(tag._id) && onToggleTag(tag._id, false))}
                          >
                            {t("toolbarTagsClear")}
                          </button>
                        </div>
                        {/* Search */}
                        <div className="border-b border-slate-100 px-3 py-2 dark:border-[#243044]">
                          <input
                            type="search"
                            value={tagSearch}
                            onChange={(e) => setTagSearch(e.target.value)}
                            placeholder={t("toolbarTagsSearch")}
                            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30 dark:border-[#243044] dark:bg-[#1A2234] dark:text-slate-100 dark:placeholder:text-slate-500"
                          />
                        </div>
                        {/* Tag list */}
                        <div className="max-h-60 overflow-y-auto py-1">
                          {tags.filter((tag) => !tagSearch.trim() || tag.name?.toLowerCase().includes(tagSearch.toLowerCase())).length === 0 ? (
                            <p className="px-3 py-2 text-xs text-slate-500">{t("noTagsForCatalog")}</p>
                          ) : (
                            tags
                              .filter((tag) => !tagSearch.trim() || tag.name?.toLowerCase().includes(tagSearch.toLowerCase()))
                              .map((tag) => {
                                const checked = selectedTagIds.includes(tag._id);
                                return (
                                  <label
                                    key={tag._id}
                                    className="flex cursor-pointer items-center gap-2.5 px-3 py-2 text-sm text-slate-800 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-[#1A2234]"
                                  >
                                    <input
                                      type="checkbox"
                                      className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-600"
                                      checked={checked}
                                      disabled={disabled}
                                      onChange={(e) => onToggleTag(tag._id, e.target.checked)}
                                    />
                                    {tag.name}
                                  </label>
                                );
                              })
                          )}
                        </div>
                      </>
                    )}
                  </div>
                ) : null}
              </div>
            ) : null}

            {showVehicle ? (
              <div className="relative z-50">
                <button
                  type="button"
                  className={cn(menuBtn, (openMenu === "vehicle" || partMotorFilter === "motor") && menuBtnActive)}
                  disabled={disabled}
                  aria-expanded={openMenu === "vehicle"}
                  onClick={() => setOpenMenu((m) => (m === "vehicle" ? null : "vehicle"))}
                >
                  <Car className="h-3.5 w-3.5 text-teal-800 dark:text-teal-300" strokeWidth={1.5} />
                  {partMotorFilter === "motor" ? t("toolbarVehicleMotor") : t("toolbarVehicleAll")}
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.5} />
                </button>
                {openMenu === "vehicle" ? (
                  <div className="absolute right-0 top-full z-50 mt-1 w-56 rounded-xl border border-slate-200 bg-white py-1 shadow-xl dark:border-[#243044] dark:bg-[#111827]">
                    <button
                      type="button"
                      className={cn(
                        "flex w-full px-3 py-2 text-left text-sm text-teal-950 hover:bg-slate-50 dark:text-teal-100 dark:hover:bg-[#1A2234]",
                        partMotorFilter === "all" && "bg-teal-50 font-medium dark:bg-teal-950/40"
                      )}
                      onClick={() => {
                        onPartMotorFilterChange?.("all");
                        closeMenus();
                      }}
                    >
                      {t("toolbarVehicleAll")}
                    </button>
                    <button
                      type="button"
                      className={cn(
                        "flex w-full px-3 py-2 text-left text-sm text-teal-950 hover:bg-slate-50 dark:text-teal-100 dark:hover:bg-[#1A2234]",
                        partMotorFilter === "motor" && "bg-teal-50 font-medium dark:bg-teal-950/40"
                      )}
                      onClick={() => {
                        onPartMotorFilterChange?.("motor");
                        closeMenus();
                      }}
                    >
                      {t("toolbarVehicleMotor")}
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}

            <div className="relative z-50">
              <button
                type="button"
                className={cn(menuBtn, (openMenu === "status" || statusFilterActive) && menuBtnActive)}
                disabled={disabled}
                aria-expanded={openMenu === "status"}
                onClick={() => setOpenMenu((m) => (m === "status" ? null : "status"))}
              >
                <Filter className="h-3.5 w-3.5 text-teal-800 dark:text-teal-300" strokeWidth={1.5} />
                {statusButtonLabel}
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.5} />
              </button>
              {openMenu === "status" && isCheckboxStatus ? (
                <div
                  className="absolute right-0 top-full z-50 mt-1 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-[#243044] dark:bg-[#111827]"
                  role="group"
                  aria-label={t("toolbarItemStatusAria")}
                >
                  <label className="flex cursor-pointer items-center gap-3 border-b border-slate-100 px-2 py-2.5 text-sm font-medium text-teal-950 dark:border-[#243044] dark:text-teal-100">
                    <input
                      type="checkbox"
                      className="h-4 w-4 shrink-0 rounded border-slate-300 text-teal-600 focus:ring-teal-600"
                      checked={includeActive}
                      disabled={disabled}
                      onChange={(e) => onIncludeActiveChange?.(e.target.checked)}
                    />
                    {t("statusCheckboxActive")}
                  </label>
                  <label className="flex cursor-pointer items-center gap-3 px-2 py-2.5 text-sm font-medium text-teal-950 dark:text-teal-100">
                    <input
                      type="checkbox"
                      className="h-4 w-4 shrink-0 rounded border-slate-300 text-teal-600 focus:ring-teal-600"
                      checked={includeInactive}
                      disabled={disabled}
                      onChange={(e) => onIncludeInactiveChange?.(e.target.checked)}
                    />
                    {t("statusCheckboxInactive")}
                  </label>
                </div>
              ) : null}
              {openMenu === "status" && !isCheckboxStatus ? (
                <div className="absolute right-0 top-full z-50 mt-1 w-56 rounded-xl border border-slate-200 bg-white py-1 shadow-xl dark:border-[#243044] dark:bg-[#111827]">
                  <button
                    type="button"
                    className={cn(
                      "flex w-full px-3 py-2 text-left text-sm text-teal-950 hover:bg-slate-50 dark:text-teal-100 dark:hover:bg-[#1A2234]",
                      statusScope === "all" && "bg-teal-50 font-medium dark:bg-teal-950/40"
                    )}
                    onClick={() => {
                      onStatusScopeChange?.("all");
                      closeMenus();
                    }}
                  >
                    {allStatusLabel}
                  </button>
                  <button
                    type="button"
                    className={cn(
                      "flex w-full px-3 py-2 text-left text-sm text-teal-950 hover:bg-slate-50 dark:text-teal-100 dark:hover:bg-[#1A2234]",
                      statusScope === "active" && "bg-teal-50 font-medium dark:bg-teal-950/40"
                    )}
                    onClick={() => {
                      onStatusScopeChange?.("active");
                      closeMenus();
                    }}
                  >
                    {t("toolbarActiveOnlyOption")}
                  </button>
                  <button
                    type="button"
                    className={cn(
                      "flex w-full px-3 py-2 text-left text-sm text-teal-950 hover:bg-slate-50 dark:text-teal-100 dark:hover:bg-[#1A2234]",
                      statusScope === "inactive" && "bg-teal-50 font-medium dark:bg-teal-950/40"
                    )}
                    onClick={() => {
                      onStatusScopeChange?.("inactive");
                      closeMenus();
                    }}
                  >
                    {t("toolbarInactiveOnlyOption")}
                  </button>
                </div>
              ) : null}
            </div>

            {/* Language display toggles */}
            <div
              className="inline-flex h-8 items-center overflow-hidden rounded-full border border-slate-200 bg-white shadow-sm dark:border-[#243044] dark:bg-[#111827]"
              role="group"
              aria-label={t("catalogLanguagesLabel")}
            >
              {enabledLanguages.map((lang, idx) => {
                const active = isActive(lang);
                const isLast = idx === enabledLanguages.length - 1;
                return (
                  <button
                    key={lang}
                    type="button"
                    disabled={disabled || (active && activeLanguages.length === 1)}
                    aria-pressed={active}
                    onClick={() => toggleLanguage(lang)}
                    className={cn(
                      "inline-flex h-full items-center px-2.5 text-xs font-semibold transition-colors",
                      !isLast && "border-r border-slate-200 dark:border-[#243044]",
                      active
                        ? "bg-teal-50 text-teal-800 dark:bg-teal-900/30 dark:text-teal-200"
                        : "text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-[#1A2234]",
                      "disabled:cursor-not-allowed disabled:opacity-50"
                    )}
                  >
                    {LANG_LABELS[lang]}
                  </button>
                );
              })}
            </div>

            {supportsFrenchTranslationFilter && onShowMissingFrenchOnlyChange ? (
              <button
                type="button"
                className={cn(menuBtn, showMissingFrenchOnly && menuBtnActive)}
                disabled={disabled}
                onClick={() => onShowMissingFrenchOnlyChange(!showMissingFrenchOnly)}
              >
                <Tag className="h-4 w-4 text-teal-800 dark:text-teal-300" strokeWidth={1.5} />
                {t("toolbarMissingFrenchOnly")}
              </button>
            ) : null}

            <Button
              type="button"
              variant="primary"
              size="sm"
              force3d
              data-testid={addTestId}
              disabled={disabled}
              onClick={onAddItem}
            >
              {addLabel}
            </Button>
          </div>
        </div>

        {!isCheckboxStatus && (statusScope === "active" || statusScope === "inactive") ? (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-50 pt-3 dark:border-[#243044]/80">
            {statusScope === "active" ? (
              <FilterChip
                label={t("discountActiveChip")}
                removeAria={t("itemRemoveActiveFilter")}
                onRemove={() => onStatusScopeChange?.("all")}
              />
            ) : (
              <FilterChip
                label={t("discountInactiveChip")}
                removeAria={t("itemRemoveInactiveFilter")}
                onRemove={() => onStatusScopeChange?.("all")}
              />
            )}
          </div>
        ) : null}
        {supportsFrenchTranslationFilter && showMissingFrenchOnly && onShowMissingFrenchOnlyChange ? (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-50 pt-3 dark:border-[#243044]/80">
            <FilterChip
              label={t("toolbarMissingFrenchOnly")}
              removeAria={t("toolbarRemoveMissingFrenchFilter")}
              onRemove={() => onShowMissingFrenchOnlyChange(false)}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
