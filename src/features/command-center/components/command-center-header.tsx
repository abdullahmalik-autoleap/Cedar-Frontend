"use client";

// ── Imports ──────────────────────────────────────────
import { RefreshCcw } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { formatCurrency } from "@/shared/lib/format-currency";

import { QuickActionsBar } from "./quick-actions-bar";

// ── Types ────────────────────────────────────────────
interface CommandCenterHeaderProps {
  carsInShopCount: number;
  appointmentsCount: number;
  revenueValue: number;
  isRefreshing: boolean;
  onSearchClick: () => void;
}

// ── Component ────────────────────────────────────────
export const CommandCenterHeader = ({
  carsInShopCount,
  appointmentsCount,
  revenueValue,
  isRefreshing,
  onSearchClick,
}: CommandCenterHeaderProps) => {
  const t = useTranslations("commandCenter");
  const locale = useLocale();

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white px-4 py-3.5 shadow-sm dark:border-[#243044] dark:bg-[#111827] sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs ring-1 ring-inset ring-blue-300 dark:bg-blue-950/30 dark:ring-blue-400/30">
          <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
            {t("header.carsInShop", { count: carsInShopCount })}
          </span>
          <span className="text-blue-300 dark:text-blue-400/40">|</span>
          <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
            {t("header.appointmentsToday", { count: appointmentsCount })}
          </span>
          <span className="text-blue-300 dark:text-blue-400/40">|</span>
          <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
            {formatCurrency(revenueValue, locale, { maximumFractionDigits: 0 })}
          </span>
          {isRefreshing ? (
            <RefreshCcw
              className="h-3.5 w-3.5 animate-spin text-slate-500 dark:text-slate-400"
              strokeWidth={1.5}
            />
          ) : null}
        </div>

        <QuickActionsBar onSearchClick={onSearchClick} />
      </div>
    </header>
  );
};
