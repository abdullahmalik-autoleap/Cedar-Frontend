"use client";

import { Search } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/shared/components/ui/button";

export interface CatalogSalesCodesToolbarProps {
  disabled?: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  onCreateSalesCode: () => void;
}

export function CatalogSalesCodesToolbar({
  disabled,
  search,
  onSearchChange,
  onCreateSalesCode,
}: CatalogSalesCodesToolbarProps) {
  const t = useTranslations("catalog");
  const searchId = "catalog-sales-codes-toolbar-search";

  return (
    <div className="relative border-b border-gray-100 px-4 py-4 dark:border-gray-800">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-3">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
            strokeWidth={1.75}
            aria-hidden
          />
          <label htmlFor={searchId} className="sr-only">
            {t("salesCodesSearchLabel")}
          </label>
          <input
            id={searchId}
            type="search"
            data-testid="catalog-sales-codes-search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            disabled={disabled}
            placeholder={t("salesCodesSearchPlaceholder")}
            className="h-10 w-full rounded-lg border border-gray-200 bg-white py-2 pl-10 pr-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-500"
          />
        </div>

        <div className="flex shrink-0 justify-end">
          <Button
            type="button"
            data-testid="catalog-create-sales-code"
            className="h-10 gap-1.5 rounded-lg bg-teal-600 px-4 hover:bg-teal-500 dark:bg-teal-600 dark:hover:bg-teal-500"
            disabled={disabled}
            onClick={onCreateSalesCode}
          >
            {t("toolbarCreateSalesCode")}
          </Button>
        </div>
      </div>
    </div>
  );
}
