"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, X } from "lucide-react";

import { defaultLocale, getCurrencyCode } from "@/i18n/config";

import type { CatalogServiceRow } from "../lib/mock-types";

import { useServiceSearch } from "../hooks/use-service-search";

interface ServiceSearchDialogLabels {
  title: string;
  placeholder: string;
  empty: string;
  loading: string;
  close: string;
}

interface ServiceSearchDialogProps {
  open: boolean;
  companyId: string | null;
  shopId: string | null;
  seedQuery?: string;
  labels: ServiceSearchDialogLabels;
  onClose: () => void;
  onPickService: (service: CatalogServiceRow) => void;
}

function toTitle(value: string | null | undefined, fallback: string): string {
  const normalized = value?.trim();
  return normalized && normalized.length > 0 ? normalized : fallback;
}

export const ServiceSearchDialog = ({
  open,
  companyId,
  shopId,
  seedQuery = "",
  labels,
  onClose,
  onPickService,
}: ServiceSearchDialogProps) => {
  const [query, setQuery] = useState("");
  const search = useServiceSearch({
    query,
    companyId,
    shopId,
    enabled: open,
  });
  const currencyFormatter = useMemo(
    () =>
      new Intl.NumberFormat(defaultLocale, {
        style: "currency",
        currency: getCurrencyCode(defaultLocale),
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    []
  );

  useEffect(() => {
    if (open) {
      setQuery(seedQuery);
      return;
    }
    setQuery("");
  }, [open, seedQuery]);

  useEffect(() => {
    if (!open) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose, open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 px-4 py-6" role="dialog" aria-modal="true" aria-label={labels.title}>
      <button
        type="button"
        aria-label={labels.close}
        className="absolute inset-0 cursor-default"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xl dark:border-zinc-700 dark:bg-zinc-950">
        <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3 dark:border-zinc-800">
          <h3 className="text-sm font-semibold text-stone-900 dark:text-zinc-100">{labels.title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-700 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-200"
            aria-label={labels.close}
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="border-b border-stone-200 p-4 dark:border-zinc-800">
          <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900">
            <Search className="h-4 w-4 text-stone-500 dark:text-zinc-400" strokeWidth={1.5} />
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={labels.placeholder}
              className="w-full bg-transparent text-sm text-stone-900 outline-none placeholder:text-stone-400 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
          </div>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-3">
          {search.isLoading ? (
            <p className="px-2 py-4 text-sm text-stone-500 dark:text-zinc-400">{labels.loading}</p>
          ) : search.isError ? (
            <p className="px-2 py-4 text-sm text-red-600 dark:text-red-400">{search.errorMessage}</p>
          ) : search.rows.length === 0 ? (
            <p className="px-2 py-4 text-sm text-stone-500 dark:text-zinc-400">{labels.empty}</p>
          ) : (
            <div className="space-y-2">
              {search.rows.map((service) => (
                <button
                  key={service._id}
                  type="button"
                  onClick={() => {
                    onPickService(service);
                    onClose();
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50/70 px-3 py-2 text-left transition-colors hover:border-teal-300 hover:bg-teal-50/60 dark:border-zinc-700 dark:bg-zinc-900/60 dark:hover:border-teal-600 dark:hover:bg-teal-950/20"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-stone-900 dark:text-zinc-100">
                      {toTitle(service.title, service._id)}
                    </p>
                    <p className="mt-0.5 text-xs text-stone-500 dark:text-zinc-400">
                      {typeof service.itemCount === "number" ? `${service.itemCount.toString()} items` : service._id}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-sm font-semibold text-stone-800 dark:text-zinc-200">
                    {currencyFormatter.format(service.serviceTotal?.total ?? 0)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
