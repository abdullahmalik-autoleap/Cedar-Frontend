"use client";

import { X } from "lucide-react";
import { useTranslations } from "next-intl";

import type { StockHealthFilter } from "@/features/inventory/types";

// ── Types ────────────────────────────────────────────

interface StockFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  activeStatus: boolean;
  onActiveStatusChange: (value: boolean) => void;
  supplier: string;
  onSupplierChange: (value: string) => void;
  stockHealth: StockHealthFilter;
  onStockHealthChange: (value: StockHealthFilter) => void;
  category: string;
  onCategoryChange: (value: string) => void;
  disabled?: boolean;
}

// ── Shared classes ───────────────────────────────────

const INPUT_CLASS =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm placeholder:text-gray-400 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-500";

const SELECT_CLASS =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100";

// ── Component ────────────────────────────────────────

export const StockFilters = ({
  search,
  onSearchChange,
  activeStatus,
  onActiveStatusChange,
  supplier,
  onSupplierChange,
  stockHealth,
  onStockHealthChange,
  category,
  onCategoryChange,
  disabled,
}: StockFiltersProps) => {
  const t = useTranslations("inventory");

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
      <div className="min-w-0 flex-1">
        <label htmlFor="inv-stock-search" className="sr-only">
          {t("searchLabel")}
        </label>
        <input
          id="inv-stock-search"
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          disabled={disabled}
          placeholder={t("searchPlaceholder")}
          className={INPUT_CLASS}
        />
      </div>

      <div className="w-40 shrink-0">
        <label htmlFor="inv-stock-health" className="sr-only">
          {t("stockHealthLabel")}
        </label>
        <select
          id="inv-stock-health"
          value={stockHealth}
          onChange={(e) => onStockHealthChange(e.target.value as StockHealthFilter)}
          disabled={disabled}
          className={SELECT_CLASS}
        >
          <option value="">{t("stockHealthAll")}</option>
          <option value="inStock">{t("stockHealthInStock")}</option>
          <option value="lowStock">{t("stockHealthLow")}</option>
          <option value="outOfStock">{t("stockHealthOut")}</option>
        </select>
      </div>

      <div className="relative w-44 shrink-0">
        <label htmlFor="inv-stock-supplier" className="sr-only">
          {t("supplierLabel")}
        </label>
        <input
          id="inv-stock-supplier"
          type="text"
          value={supplier}
          onChange={(e) => onSupplierChange(e.target.value)}
          disabled={disabled}
          placeholder={t("supplierPlaceholder")}
          className={INPUT_CLASS}
        />
        {supplier && (
          <button
            type="button"
            onClick={() => onSupplierChange("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            aria-label={t("filterClear")}
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        )}
      </div>

      <div className="relative w-36 shrink-0">
        <label htmlFor="inv-stock-category" className="sr-only">
          {t("categoryLabel")}
        </label>
        <input
          id="inv-stock-category"
          type="text"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          disabled={disabled}
          placeholder={t("categoryPlaceholder")}
          className={INPUT_CLASS}
        />
        {category && (
          <button
            type="button"
            onClick={() => onCategoryChange("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            aria-label={t("filterClear")}
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        )}
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
        <input
          type="checkbox"
          checked={activeStatus}
          onChange={(e) => onActiveStatusChange(e.target.checked)}
          disabled={disabled}
          className="h-4 w-4 rounded border-gray-300 text-teal-600 focus:ring-teal-600 dark:border-gray-600 dark:bg-gray-900"
        />
        {t("activeOnly")}
      </label>
    </div>
  );
};
