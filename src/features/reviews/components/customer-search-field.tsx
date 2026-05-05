"use client"; // Client: interactive search input with dropdown

import type { RefObject } from "react";
import { Globe, Search, User, X } from "lucide-react";
import type { useTranslations } from "next-intl";

import type { CustomerSearchResult } from "@/features/reviews/types";

// ── Types ─────────────────────────────────────────────

interface CustomerSearchFieldProps {
  selectedCustomer: CustomerSearchResult | null;
  customerQuery: string;
  onCustomerQueryChange: (value: string) => void;
  showDropdown: boolean;
  onShowDropdown: (value: boolean) => void;
  language: "EN" | "FR";
  onToggleLanguage: () => void;
  onSelectCustomer: (customer: CustomerSearchResult) => void;
  onClearCustomer: () => void;
  searchRef: RefObject<HTMLInputElement | null>;
  customers: CustomerSearchResult[];
  isSearching: boolean;
  debouncedQueryLength: number;
  t: ReturnType<typeof useTranslations<"reviews">>;
}

// ── Component ─────────────────────────────────────────

export const CustomerSearchField = ({
  selectedCustomer,
  customerQuery,
  onCustomerQueryChange,
  showDropdown,
  onShowDropdown,
  language,
  onToggleLanguage,
  onSelectCustomer,
  onClearCustomer,
  searchRef,
  customers,
  isSearching,
  debouncedQueryLength,
  t,
}: CustomerSearchFieldProps) => {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-slate-900 dark:text-slate-100">
        {t("sendRequestCustomerLabel")}<span className="text-red-500">*</span>
      </label>
      <div className="relative">
        {selectedCustomer ? (
          <div className="flex h-11 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 dark:border-[#243044] dark:bg-[#111827]">
            <User className="h-4 w-4 shrink-0 text-teal-600" strokeWidth={1.5} />
            <span className="flex-1 truncate text-sm font-medium text-teal-700 dark:text-teal-400">
              {selectedCustomer.fullName}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onToggleLanguage}
                className="flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium text-slate-500 hover:bg-slate-200 dark:hover:bg-[#1A2234]"
              >
                <Globe className="h-3.5 w-3.5" strokeWidth={1.5} />
                {language}
              </button>
              <button
                type="button"
                aria-label={t("sendRequestCustomerClear")}
                onClick={onClearCustomer}
                className="rounded p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        ) : (
          <>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" strokeWidth={1.5} />
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 dark:border-[#243044] dark:bg-[#111827]">
              <input
                ref={searchRef}
                type="text"
                value={customerQuery}
                onChange={(e) => {
                  onCustomerQueryChange(e.target.value);
                  onShowDropdown(true);
                }}
                onFocus={() => onShowDropdown(true)}
                placeholder={t("sendRequestCustomerPlaceholder")}
                className="h-11 flex-1 bg-transparent pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
              />
              <div className="flex shrink-0 items-center gap-1 pr-2">
                <button
                  type="button"
                  onClick={onToggleLanguage}
                  className="flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium text-slate-500 hover:bg-slate-200 dark:hover:bg-[#1A2234]"
                >
                  <Globe className="h-3.5 w-3.5" strokeWidth={1.5} />
                  {language}
                </button>
              </div>
            </div>
            {showDropdown && debouncedQueryLength >= 2 && (
              <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-60 overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg dark:border-[#243044] dark:bg-[#0C1222]">
                {isSearching ? (
                  <p className="px-3 py-3 text-sm text-slate-500">{t("sendRequestCustomerSearching")}</p>
                ) : customers.length === 0 ? (
                  <p className="px-3 py-3 text-sm text-slate-500">{t("sendRequestCustomerNoResults")}</p>
                ) : (
                  customers.map((c) => (
                    <button
                      key={c._id}
                      type="button"
                      className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-[#1A2234]"
                      onClick={() => onSelectCustomer(c)}
                    >
                      <User className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={1.5} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">{c.fullName}</p>
                        {c.email && <p className="truncate text-xs text-slate-500">{c.email}</p>}
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
