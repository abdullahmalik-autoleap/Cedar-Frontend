"use client"; // Client: renders interactive customer search result actions

// ── Imports ──────────────────────────────────────────
import { Phone, User } from "lucide-react";
import { useTranslations } from "next-intl";

import type { CustomerSearchResult } from "../types";

import { formatPhone } from "../lib/formatters";
import { getActiveMobileContacts } from "../lib/mobile-contact";

// ── Types ────────────────────────────────────────────

interface CustomerSearchResultsProps {
  customers: CustomerSearchResult[];
  isFetching: boolean;
  isVisible: boolean;
  onSelectCustomer: (customer: CustomerSearchResult) => void;
}

// ── Component ────────────────────────────────────────

export const CustomerSearchResults = ({
  customers,
  isFetching,
  isVisible,
  onSelectCustomer,
}: CustomerSearchResultsProps) => {
  const t = useTranslations("messaging");

  if (!isVisible) {
    return null;
  }

  return (
    <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-56 overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg dark:border-navy-600 dark:bg-navy-800">
      {isFetching && <p className="px-3 py-3 text-xs text-slate-500">{t("searchLoading")}</p>}
      {!isFetching && customers.length === 0 && (
        <p className="px-3 py-3 text-xs text-slate-500">{t("searchNoMobile")}</p>
      )}
      {!isFetching &&
        customers.map((customer) => {
          const mobileContacts = getActiveMobileContacts(customer);
          return (
            <button
              key={customer._id}
              type="button"
              onClick={() => onSelectCustomer(customer)}
              className="flex w-full items-start gap-3 px-3 py-2.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-navy-700"
            >
              <User className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" strokeWidth={1.5} />
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{customer.fullName}</p>
                <div className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5">
                  {mobileContacts.map((info) => (
                    <span key={info._id} className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                      <Phone className="h-3 w-3" strokeWidth={1.5} />
                      {formatPhone(info.value)}
                      {info.isPrimary && (
                        <span className="rounded bg-slate-100 px-1 py-px text-xs font-medium text-slate-500 dark:bg-navy-600">
                          {t("primaryBadge")}
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            </button>
          );
        })}
    </div>
  );
};

