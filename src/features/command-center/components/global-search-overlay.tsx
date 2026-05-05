"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { useTranslations } from "next-intl";

import type { GlobalSearchHit } from "../lib/global-search-parsers";

// ── Local mock search results ────────────────────────────────────────────────

const MOCK_SEARCH_HITS: GlobalSearchHit[] = [
  { id: "hit-1", title: "John Smith", subtitle: "customer", href: "/customers/cust-001" },
  { id: "hit-2", title: "Sarah Johnson", subtitle: "customer", href: "/customers/cust-002" },
  { id: "hit-3", title: "RO #1042 - 2021 Toyota Camry", subtitle: "repairOrder", href: "/repair-orders/order-001" },
  { id: "hit-4", title: "RO #1043 - 2019 Honda Civic", subtitle: "repairOrder", href: "/repair-orders/order-002" },
  { id: "hit-5", title: "RO #1044 - 2022 Ford F-150", subtitle: "repairOrder", href: "/repair-orders/order-003" },
  { id: "hit-6", title: "Bob Williams", subtitle: "customer", href: "/customers/cust-003" },
  { id: "hit-7", title: "Emily Davis", subtitle: "customer", href: "/customers/cust-004" },
  { id: "hit-8", title: "2020 BMW X3", subtitle: "vehicle", href: "/repair-orders/order-004" },
];

// ── Types ───────────────────────────────────────────────

interface GlobalSearchOverlayProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// ── Component ───────────────────────────────────────────

export const GlobalSearchOverlay = ({ open, onOpenChange }: GlobalSearchOverlayProps) => {
  const t = useTranslations("commandCenter.searchOverlay");
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedQuery(query.trim()), 220);
    return () => window.clearTimeout(id);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [onOpenChange, open]);

  const results = useMemo(() => {
    if (!debouncedQuery) return [];
    const lower = debouncedQuery.toLowerCase();
    return MOCK_SEARCH_HITS.filter(
      (hit) =>
        hit.title.toLowerCase().includes(lower) ||
        hit.subtitle.toLowerCase().includes(lower)
    );
  }, [debouncedQuery]);

  const hasResults = results.length > 0;

  const emptyMessage = useMemo(() => {
    if (!debouncedQuery) return t("hint");
    return t("noResults");
  }, [debouncedQuery, t]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-white/98 backdrop-blur-sm dark:bg-[#0A0E1A]/95">
      <div className="mx-auto flex h-full w-full max-w-5xl flex-col px-6 py-10">
        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{t("title")}</p>
          <button
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-[#243044] dark:text-slate-300 dark:hover:bg-[#1A2234]"
            onClick={() => onOpenChange(false)}
            type="button"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="mx-auto w-full max-w-3xl">
          <div className="flex items-center gap-3 rounded-2xl border border-slate-300 bg-white px-5 py-4 shadow-sm dark:border-[#243044] dark:bg-[#111827]">
            <Search className="h-6 w-6 text-slate-400 dark:text-slate-500" strokeWidth={1.5} />
            <input
              autoFocus
              className="w-full bg-transparent text-2xl font-semibold text-slate-900 outline-none placeholder:text-slate-400 dark:text-slate-100"
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("placeholder")}
              value={query}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{t("shortcut")}</p>
        </div>

        <div className="mx-auto mt-8 w-full max-w-3xl flex-1 overflow-y-auto">
          {!hasResults ? (
            <div
              className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-6 text-center text-sm text-slate-500 dark:border-[#243044] dark:bg-[#111827] dark:text-slate-400"
              role="status"
            >
              {emptyMessage}
            </div>
          ) : (
            <div className="space-y-2">
              {results.map((result) => (
                <Link
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 hover:bg-slate-50 dark:border-[#243044] dark:bg-[#111827] dark:hover:bg-[#1A2234]"
                  href={result.href}
                  key={result.id}
                  onClick={() => onOpenChange(false)}
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{result.title}</p>
                    <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">{result.subtitle}</p>
                  </div>
                  <span className="text-xs font-medium text-teal-700 dark:text-teal-400">{t("open")}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
