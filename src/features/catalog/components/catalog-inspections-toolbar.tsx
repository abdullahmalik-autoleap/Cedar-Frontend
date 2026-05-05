"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronDown, Filter, LayoutGrid, Search } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/cn";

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

export interface CatalogInspectionsToolbarProps {
  disabled?: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  /** Empty string = all categories. */
  categoryFilter: string;
  onCategoryFilterChange: (value: string) => void;
  categoryOptions: string[];
  onCreateInspectionItem: () => void;
}

export function CatalogInspectionsToolbar({
  disabled,
  search,
  onSearchChange,
  categoryFilter,
  onCategoryFilterChange,
  categoryOptions,
  onCreateInspectionItem,
}: CatalogInspectionsToolbarProps) {
  const t = useTranslations("catalog");
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);

  const closeMenus = useCallback(() => setCategoryMenuOpen(false), []);
  useCloseOnEscape(categoryMenuOpen, closeMenus);

  const menuBtn =
    "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-xs font-semibold text-teal-950 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-900 dark:text-teal-100 dark:hover:bg-gray-800";

  const menuBtnActive = "bg-slate-100 dark:bg-slate-800/80";

  const searchId = "catalog-inspections-toolbar-search";
  const categoryButtonLabel =
    categoryFilter === "" ? t("inspectionsCategoryAll") : categoryFilter;

  return (
    <div
      className={cn(
        "relative border-b border-gray-100 px-4 py-4 dark:border-gray-800",
        categoryMenuOpen && "z-20"
      )}
    >
      {categoryMenuOpen ? (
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
              {t("inspectionsSearchLabel")}
            </label>
            <input
              id={searchId}
              type="search"
              data-testid="catalog-inspections-search"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              disabled={disabled}
              placeholder={t("inspectionsSearchPlaceholder")}
              className="h-8 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-xs text-gray-900 placeholder:text-gray-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:justify-end">
            <div className="relative z-50 flex items-center gap-2">
              <Filter
                className="hidden h-5 w-5 shrink-0 text-teal-800 dark:text-teal-300 sm:block"
                strokeWidth={1.75}
                aria-hidden
              />
              <div className="relative">
                <button
                  type="button"
                  data-testid="catalog-inspections-category-filter"
                  className={cn(menuBtn, categoryMenuOpen && menuBtnActive)}
                  disabled={disabled}
                  aria-expanded={categoryMenuOpen}
                  aria-haspopup="listbox"
                  aria-label={t("inspectionsCategoryFilterAria")}
                  onClick={() => setCategoryMenuOpen((o) => !o)}
                >
                  <LayoutGrid
                    className="h-3.5 w-3.5 text-teal-800 dark:text-teal-300"
                    strokeWidth={1.75}
                    aria-hidden
                  />
                  <span className="max-w-[12rem] truncate">{categoryButtonLabel}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-gray-400" strokeWidth={1.75} />
                </button>
                {categoryMenuOpen ? (
                  <div
                    className="absolute right-0 top-full z-50 mt-1 max-h-64 w-64 overflow-y-auto rounded-xl border border-gray-200 bg-white py-1 shadow-xl dark:border-gray-700 dark:bg-gray-900"
                    role="listbox"
                    aria-label={t("inspectionsCategoryFilterAria")}
                  >
                    <button
                      type="button"
                      className={cn(
                        "flex w-full px-3 py-2 text-left text-sm text-teal-950 hover:bg-slate-50 dark:text-teal-100 dark:hover:bg-gray-800",
                        categoryFilter === "" && "bg-teal-50 font-medium dark:bg-teal-950/40"
                      )}
                      onClick={() => {
                        onCategoryFilterChange("");
                        closeMenus();
                      }}
                    >
                      {t("inspectionsCategoryAll")}
                    </button>
                    {categoryOptions.map((name) => (
                      <button
                        key={name}
                        type="button"
                        className={cn(
                          "flex w-full px-3 py-2 text-left text-sm text-teal-950 hover:bg-slate-50 dark:text-teal-100 dark:hover:bg-gray-800",
                          categoryFilter === name && "bg-teal-50 font-medium dark:bg-teal-950/40"
                        )}
                        onClick={() => {
                          onCategoryFilterChange(name);
                          closeMenus();
                        }}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>

            <Button
              type="button"
              variant="primary"
              size="sm"
              force3d
              data-testid="catalog-create-inspection-item"
              disabled={disabled}
              onClick={onCreateInspectionItem}
            >
              {t("toolbarAddInspectionItem")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
