"use client"; // Client: clear selected customer interaction

// ── Imports ──────────────────────────────────────────
import { Phone, User, X } from "lucide-react";

import type { CustomerContactInfo, CustomerSearchResult } from "../types";

import { formatPhone } from "../lib/formatters";

// ── Types ────────────────────────────────────────────

interface SelectedCustomerPillProps {
  clearCustomerAriaLabel: string;
  contact: CustomerContactInfo;
  customer: CustomerSearchResult;
  onClear: () => void;
}

// ── Component ────────────────────────────────────────

export const SelectedCustomerPill = ({
  clearCustomerAriaLabel,
  contact,
  customer,
  onClear,
}: SelectedCustomerPillProps) => {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-teal-200 bg-teal-50 px-3 py-2.5 dark:border-teal-700/40 dark:bg-teal-700/15">
      <User className="h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400" strokeWidth={1.5} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-teal-800 dark:text-teal-300">{customer.fullName}</p>
        <div className="flex items-center gap-1 text-xs text-teal-600 dark:text-teal-400">
          <Phone className="h-3 w-3" strokeWidth={1.5} />
          {formatPhone(contact.value)}
        </div>
      </div>
      <button
        type="button"
        aria-label={clearCustomerAriaLabel}
        onClick={onClear}
        className="text-teal-500 hover:text-teal-700 dark:text-teal-400"
      >
        <X className="h-4 w-4" strokeWidth={1.5} />
      </button>
    </div>
  );
};
