"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronDown, Filter, Search } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/cn";

import {
  CATEGORY_CATALOG_ITEM_FILTERS,
  type CategoryCatalogItemFilter,
} from "@/features/catalog/lib/category-catalog-item-filter";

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

function itemFilterLabelKey(value: CategoryCatalogItemFilter): string {
  switch (value) {
    case "part":
      return "categoriesItemPart";
    case "tire":
      return "categoriesItemTire";
    case "labor":
      return "categoriesItemLabor";
    case "hazmatFee":
      return "categoriesItemFees";
    case "discount":
      return "categoriesItemDiscount";
  }
}

export interface CatalogCategoriesToolbarProps {
  disabled?: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  itemType: CategoryCatalogItemFilter;
  onItemTypeChange: (value: CategoryCatalogItemFilter) => void;
  onCreateCategory: () => void;
}

export function CatalogCategoriesToolbar({
  disabled,
  search,
  onSearchChange,
  itemType,
  onItemTypeChange,
  onCreateCategory,
}: CatalogCategoriesToolbarProps) {
  const t = useTranslations("catalog");
  const [itemMenuOpen, setItemMenuOpen] = useState(false);

  const closeMenus = useCallback(() => setItemMenuOpen(false), []);
  useCloseOnEscape(itemMenuOpen, closeMenus);

  const menuBtn =
    "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-xs font-semibold text-teal-950 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-900 dark:text-teal-100 dark:hover:bg-gray-800";

  const menuBtnActive = "bg-slate-100 dark:bg-slate-800/80";

  const searchId = "catalog-categories-toolbar-search";

  return (
    <div
      className={cn(
        "relative border-b border-gray-100 px-4 py-4 dark:border-gray-800",
        itemMenuOpen && "z-20"
      )}
    >
      {itemMenuOpen ? (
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
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
              strokeWidth={1.75}
              aria-hidden
            />
            <label htmlFor={searchId} className="sr-only">
              {t("categoriesSearchLabel")}
            </label>
            <input
              id={searchId}
              type="search"
              data-testid="catalog-categories-search"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              disabled={disabled}
              placeholder={t("categoriesSearchPlaceholder")}
              className="h-8 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-xs text-gray-900 placeholder:text-gray-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:justify-end">
            <div className="relative z-50">
              <button
                type="button"
                data-testid="catalog-categories-item-filter"
                className={cn(menuBtn, itemMenuOpen && menuBtnActive)}
                disabled={disabled}
                aria-expanded={itemMenuOpen}
                aria-haspopup="listbox"
                aria-label={t("categoriesItemFilterAria")}
                onClick={() => setItemMenuOpen((o) => !o)}
              >
                <Filter className="h-3.5 w-3.5 text-teal-800 dark:text-teal-300" strokeWidth={1.75} />
                {t("categoriesItemFilterLabel")}
                <ChevronDown className="h-3.5 w-3.5 text-gray-400" strokeWidth={1.75} />
              </button>
              {itemMenuOpen ? (
                <div
                  className="absolute right-0 top-full z-50 mt-1 w-56 rounded-xl border border-gray-200 bg-white py-2 shadow-xl dark:border-gray-700 dark:bg-gray-900"
                  role="listbox"
                  aria-label={t("categoriesItemFilterAria")}
                >
                  {CATEGORY_CATALOG_ITEM_FILTERS.map((value) => {
                    const selected = itemType === value;
                    return (
                      <label
                        key={value}
                        className="flex cursor-pointer items-center gap-3 px-3 py-2.5 text-sm font-medium text-teal-950 hover:bg-slate-50 dark:text-teal-100 dark:hover:bg-gray-800"
                      >
                        <input
                          type="radio"
                          name="catalog-category-item-type"
                          className="h-4 w-4 border-gray-300 text-teal-600 focus:ring-teal-600"
                          checked={selected}
                          disabled={disabled}
                          onChange={() => {
                            onItemTypeChange(value);
                            closeMenus();
                          }}
                        />
                        {t(itemFilterLabelKey(value))}
                      </label>
                    );
                  })}
                </div>
              ) : null}
            </div>

            <Button
              type="button"
              variant="primary"
              size="sm"
              force3d
              data-testid="catalog-create-category"
              disabled={disabled}
              onClick={onCreateCategory}
            >
              {t("toolbarCreateCategory")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
