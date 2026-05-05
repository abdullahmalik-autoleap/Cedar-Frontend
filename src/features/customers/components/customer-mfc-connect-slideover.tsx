"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { X, Search, ChevronDown, ChevronUp, MapPin, Phone, Mail, AlertCircle } from "lucide-react";
import { format, parseISO } from "date-fns";

import { Button } from "@/shared/components/ui/button";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";

import type { MfcSearchResult } from "../types";
import {
  buildMfcConnectPayload,
  useConnectToMfcMutation,
  useMfcSearch,
} from "@/features/customers/hooks/use-mfc";

interface CustomerMfcConnectSlideoverProps {
  customerId: string;
  companyId: string | null;
  shopId: string | null;
  initialSearch?: string;
  chargeAccountEnable?: boolean;
  onClose: () => void;
  onConnected: () => void;
}

function accountStatusVariant(status: string): "teal" | "amber" | "red" | "gray" {
  const s = status.toLowerCase();
  if (s === "ok") return "teal";
  if (s.includes("cash")) return "amber";
  if (s.includes("suspend")) return "red";
  return "gray";
}

const STATUS_CLASSES: Record<"teal" | "amber" | "red" | "gray", string> = {
  teal: "bg-teal-50 text-teal-700 ring-teal-200 dark:bg-teal-900/30 dark:text-teal-300 dark:ring-teal-700",
  amber: "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:ring-amber-700",
  red: "bg-red-50 text-red-700 ring-red-200 dark:bg-red-900/30 dark:text-red-300 dark:ring-red-700",
  gray: "bg-gray-50 text-gray-700 ring-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:ring-gray-700",
};

function AccountStatusBadge({ status }: { status: string }) {
  const variant = accountStatusVariant(status);
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${STATUS_CLASSES[variant]}`}>
      {status}
    </span>
  );
}

function formatDateSafe(iso: string | null): string {
  if (!iso) return "—";
  try {
    return format(parseISO(iso), "MMM d, yyyy");
  } catch {
    return "—";
  }
}

interface ResultCardProps {
  result: MfcSearchResult;
  isSelected: boolean;
  isExpanded: boolean;
  onSelect: () => void;
  onToggleExpand: () => void;
}

function ResultCard({ result, isSelected, isExpanded, onSelect, onToggleExpand }: ResultCardProps) {
  const t = useTranslations("customers.mfc");
  const contactAddr = result.addresses.find((a) => a.type === "contact") ?? result.addresses[0];
  const billingAddr = result.addresses.find((a) => a.type === "billing") ?? result.addresses[0];

  return (
    <div
      className={`rounded-lg border transition-colors ${
        isSelected
          ? "border-teal-600 bg-teal-50/60 dark:border-teal-500 dark:bg-teal-900/20"
          : "border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900"
      }`}
    >
      <button
        type="button"
        className="w-full px-4 py-3 text-left"
        onClick={onSelect}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-gray-900 dark:text-gray-100">
              {result.fleetName}
            </p>
            <p className="mt-0.5 font-mono text-xs text-gray-500 dark:text-gray-400">
              {result.fleetCode}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <AccountStatusBadge status={result.accountStatus} />
          </div>
        </div>
        {result.lastService ? (
          <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
            {t("lastService")}: {formatDateSafe(result.lastService)}
          </p>
        ) : null}
      </button>

      {isSelected ? (
        <div className="border-t border-teal-200 dark:border-teal-800/60">
          <button
            type="button"
            className="flex w-full items-center justify-between px-4 py-2 text-xs font-medium text-teal-700 hover:bg-teal-50/80 dark:text-teal-400 dark:hover:bg-teal-900/30"
            onClick={onToggleExpand}
          >
            <span>{isExpanded ? t("hideDetails") : t("showDetails")}</span>
            {isExpanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>

          {isExpanded ? (
            <div className="space-y-3 px-4 pb-4 pt-1">
              {contactAddr ? (
                <div>
                  <p className="mb-1 text-xs font-semibold text-gray-600 dark:text-gray-400">
                    {t("contactAddress")}
                  </p>
                  <div className="space-y-0.5 text-xs text-gray-700 dark:text-gray-300">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3 w-3 shrink-0 text-gray-400" />
                      {[contactAddr.address1, contactAddr.city, contactAddr.state, contactAddr.zip, contactAddr.country].filter(Boolean).join(", ") || "—"}
                    </p>
                    {contactAddr.contactMethods?.phone ? (
                      <p className="flex items-center gap-1.5">
                        <Phone className="h-3 w-3 shrink-0 text-gray-400" />
                        {contactAddr.contactMethods.phone}
                      </p>
                    ) : null}
                    {contactAddr.contactMethods?.email ? (
                      <p className="flex items-center gap-1.5">
                        <Mail className="h-3 w-3 shrink-0 text-gray-400" />
                        {contactAddr.contactMethods.email}
                      </p>
                    ) : null}
                  </div>
                </div>
              ) : null}

              {billingAddr && billingAddr !== contactAddr ? (
                <div>
                  <p className="mb-1 text-xs font-semibold text-gray-600 dark:text-gray-400">
                    {t("billingAddress")}
                  </p>
                  <div className="space-y-0.5 text-xs text-gray-700 dark:text-gray-300">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3 w-3 shrink-0 text-gray-400" />
                      {[billingAddr.address1, billingAddr.city, billingAddr.state, billingAddr.zip, billingAddr.country].filter(Boolean).join(", ") || "—"}
                    </p>
                    {billingAddr.contactMethods?.email ? (
                      <p className="flex items-center gap-1.5">
                        <Mail className="h-3 w-3 shrink-0 text-gray-400" />
                        {billingAddr.contactMethods.email}
                      </p>
                    ) : null}
                  </div>
                </div>
              ) : null}

              {result.requirements.length > 0 ? (
                <div>
                  <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-gray-600 dark:text-gray-400">
                    <AlertCircle className="h-3 w-3 text-amber-500" />
                    {t("requirements")}
                  </p>
                  <ul className="space-y-0.5">
                    {result.requirements.map((req) => (
                      <li key={req.code} className="flex items-center gap-1.5 text-xs text-gray-700 dark:text-gray-300">
                        <span className="h-1 w-1 shrink-0 rounded-full bg-gray-400" />
                        {req.display}
                        {req.requiredFlag ? (
                          <span className="text-red-500">*</span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function CustomerMfcConnectSlideover({
  customerId,
  companyId,
  shopId,
  initialSearch = "",
  chargeAccountEnable = true,
  onClose,
  onConnected,
}: CustomerMfcConnectSlideoverProps) {
  const t = useTranslations("customers.mfc");
  const panelRef = useRef<HTMLDivElement>(null);
  const [searchInput, setSearchInput] = useState(initialSearch);
  const debouncedSearch = useDebouncedValue(searchInput, 350);
  const [selectedResult, setSelectedResult] = useState<MfcSearchResult | null>(null);
  const [expandedCode, setExpandedCode] = useState<string | null>(null);

  const searchQuery = useMfcSearch(debouncedSearch, companyId, shopId);
  const connectMutation = useConnectToMfcMutation(customerId, companyId, shopId);

  useEffect(() => {
    const firstField = panelRef.current?.querySelector<HTMLInputElement>("#mfc-search-input");
    firstField?.focus();
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleConfirm = useCallback(() => {
    if (!selectedResult) return;
    const { customerPayload, contacts } = buildMfcConnectPayload(
      customerId,
      selectedResult,
      chargeAccountEnable
    );
    connectMutation.mutate(
      { customerPayload, contacts },
      {
        onSuccess: () => {
          onConnected();
          onClose();
        },
      }
    );
  }, [selectedResult, customerId, chargeAccountEnable, connectMutation, onConnected, onClose]);

  const results: MfcSearchResult[] = searchQuery.data ?? [];
  const isSearching = searchQuery.isFetching;

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[10001] flex items-center justify-center bg-black/50 p-4 md:p-6"
      role="presentation"
      onMouseDown={(e) => {
        if (panelRef.current && !panelRef.current.contains(e.target as Node)) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mfc-connect-title"
        className="flex h-[80vh] w-full max-w-lg flex-col overflow-hidden rounded-[28px] border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-900"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-gray-200 px-6 py-5 dark:border-gray-700">
          <div>
            <h2 id="mfc-connect-title" className="text-xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
              {t("slideoverTitle")}
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{t("slideoverSubtitle")}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-gray-500 hover:bg-slate-100 dark:text-gray-400 dark:hover:bg-gray-800"
            aria-label={t("closeAria")}
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        {/* Search */}
        <div className="shrink-0 px-6 py-4">
          <label htmlFor="mfc-search-input" className="mb-1.5 block text-xs font-medium text-gray-700 dark:text-gray-300">
            {t("searchLabel")}
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" strokeWidth={1.5} />
            <input
              id="mfc-search-input"
              type="text"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setSelectedResult(null);
                setExpandedCode(null);
              }}
              placeholder={t("searchPlaceholder")}
              className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-teal-400"
            />
          </div>
          {isSearching ? (
            <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">{t("searching")}</p>
          ) : null}
        </div>

        {/* Results */}
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-4">
          {!isSearching && debouncedSearch.trim().length >= 2 && results.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <img src="/assets/no-fleet-customer.svg" alt="" className="mb-4 h-20 w-auto opacity-60" />
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{t("noResults")}</p>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{t("noResultsHint")}</p>
            </div>
          ) : (
            <div className="space-y-2">
              {results.map((result) => (
                <ResultCard
                  key={result.fleetCode}
                  result={result}
                  isSelected={selectedResult?.fleetCode === result.fleetCode}
                  isExpanded={expandedCode === result.fleetCode}
                  onSelect={() => {
                    setSelectedResult(result);
                    setExpandedCode(result.fleetCode);
                  }}
                  onToggleExpand={() =>
                    setExpandedCode((prev) =>
                      prev === result.fleetCode ? null : result.fleetCode
                    )
                  }
                />
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-gray-200 bg-slate-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-950">
          <Button type="button" variant="white" onClick={onClose}>
            {t("cancel")}
          </Button>
          <Button
            type="button"
            variant="primary"
            disabled={!selectedResult}
            loading={connectMutation.isPending}
            onClick={handleConfirm}
          >
            {t("confirmConnect")}
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}
