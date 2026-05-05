"use client";

import { useTranslations } from "next-intl";

import type { OrderSource } from "@/features/accounts-payable/types";

interface OrderSourceControlProps {
  value: OrderSource;
  onChange: (v: OrderSource) => void;
  disabled?: boolean;
}

const SOURCES = ["all", "manual", "online"] as const satisfies readonly OrderSource[];

export const OrderSourceControl = ({ value, onChange, disabled }: OrderSourceControlProps) => {
  const t = useTranslations("accountsPayable");

  return (
    <div className="mb-3 md:mb-0 md:mr-4">
      <span className="mb-2 block text-xs font-medium text-gray-600 dark:text-gray-400">
        {t("orderSourceLabel")}
      </span>
      <div
        className="inline-flex rounded-lg border border-gray-200 dark:border-gray-700"
        role="radiogroup"
        aria-label={t("orderSourceLabel")}
      >
        {SOURCES.map((source) => {
          const isSelected = value === source;
          const labelKey =
            source === "all"
              ? "orderSourceAll"
              : source === "manual"
                ? "orderSourceManual"
                : "orderSourceOnline";
          return (
            <button
              key={source}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={disabled}
              onClick={() => onChange(source)}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors first:rounded-l-lg last:rounded-r-lg focus-visible:outline focus-visible:ring-2 focus-visible:ring-teal-500 disabled:opacity-50 ${
                isSelected
                  ? "bg-teal-700 text-white dark:bg-teal-600"
                  : "bg-white text-gray-600 hover:bg-slate-50 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
              }`}
            >
              {t(labelKey)}
            </button>
          );
        })}
      </div>
    </div>
  );
};
