"use client"; // Client: renders interactive new-conversation candidate rows

// ── Imports ──────────────────────────────────────────
import { Phone } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";

import type { CustomerSearchResult, SelectedContact } from "../types";

import { getAvatarColor, getInitials } from "../lib/avatar";
import { formatPhone } from "../lib/formatters";
import { pickPrimaryMobile } from "../lib/mobile-contact";

// ── Types ────────────────────────────────────────────

interface NewConversationResultsProps {
  customers: CustomerSearchResult[];
  isFetching: boolean;
  onSelect: (selection: SelectedContact) => void;
}

// ── Component ────────────────────────────────────────

export const NewConversationResults = ({
  customers,
  isFetching,
  onSelect,
}: NewConversationResultsProps) => {
  const t = useTranslations("messaging");

  if (customers.length === 0) {
    return null;
  }

  return (
    <section className="border-b border-slate-200 dark:border-navy-600">
      <header className="sticky top-0 z-10 flex items-center justify-between bg-white/95 px-4 py-1.5 backdrop-blur dark:bg-navy-800/95">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {t("groupNewConversation")}
        </p>
        {isFetching ? (
          <span className="text-xs text-slate-400 dark:text-slate-500">{t("searchLoading")}</span>
        ) : null}
      </header>

      {customers.map((customer) => {
        const contact = pickPrimaryMobile(customer);
        if (!contact) return null;
        return (
          <button
            key={customer._id}
            type="button"
            onClick={() => onSelect({ customer, contact })}
            className={cn(
              "flex w-full items-start gap-3 border-b border-slate-200 px-4 py-3 text-left transition-colors",
              "hover:bg-slate-50 dark:border-navy-600 dark:hover:bg-navy-700"
            )}
          >
            <div
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                getAvatarColor(customer._id || customer.fullName)
              )}
            >
              {getInitials(customer.fullName)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                {customer.fullName}
              </p>
              <p className="mt-1 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                <Phone className="h-3 w-3" strokeWidth={1.5} />
                {formatPhone(contact.value)}
              </p>
            </div>
          </button>
        );
      })}
    </section>
  );
};
