"use client";

import { useTranslations } from "next-intl";

interface CoresFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  disabled?: boolean;
}

export const CoresFilters = ({
  search,
  onSearchChange,
  disabled,
}: CoresFiltersProps) => {
  const t = useTranslations("inventory");

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
      <div className="min-w-0 flex-1">
        <label htmlFor="inv-cores-search" className="sr-only">
          {t("searchLabel")}
        </label>
        <input
          id="inv-cores-search"
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          disabled={disabled}
          placeholder={t("searchPlaceholder")}
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm placeholder:text-gray-400 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-500"
        />
      </div>
    </div>
  );
};
