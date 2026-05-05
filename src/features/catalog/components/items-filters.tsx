"use client";

import { useTranslations } from "next-intl";
import type { CatalogItemTabId } from "@/features/catalog/types";
import { tabToItemApiType } from "@/features/catalog/types";

interface ItemsFiltersProps {
  tab: CatalogItemTabId;
  search: string;
  onSearchChange: (value: string) => void;
  activeOnly: boolean;
  onActiveOnlyChange: (value: boolean) => void;
  disabled?: boolean;
}

export const ItemsFilters = ({
  tab,
  search,
  onSearchChange,
  activeOnly,
  onActiveOnlyChange,
  disabled,
}: ItemsFiltersProps) => {
  const t = useTranslations("catalog");
  const itemType = tabToItemApiType(tab);
  const showTagsHint = itemType === "part";

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
      <div className="min-w-0 flex-1">
        <label htmlFor={`catalog-items-search-${tab}`} className="sr-only">
          {t("searchLabel")}
        </label>
        <input
          id={`catalog-items-search-${tab}`}
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          disabled={disabled}
          placeholder={t("searchPlaceholder")}
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm placeholder:text-gray-400 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-500"
        />
      </div>
      <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
        <input
          type="checkbox"
          checked={activeOnly}
          onChange={(e) => onActiveOnlyChange(e.target.checked)}
          disabled={disabled}
          className="h-4 w-4 rounded border-gray-300 text-teal-600 focus:ring-teal-600 dark:border-gray-600 dark:bg-gray-900"
        />
        {t("activeOnly")}
      </label>
      {showTagsHint ? (
        <p className="text-xs text-gray-500 dark:text-gray-400">{t("filtersTagsHint")}</p>
      ) : null}
    </div>
  );
};
