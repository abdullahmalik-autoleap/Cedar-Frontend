"use client"; // Client: query, search state, portal

// ── Imports ──────────────────────────────────────────

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronRight, Search, X } from "lucide-react";
import { useTranslations } from "next-intl";

import type { SalesCodeGroup, SalesCodeItem } from "@/features/catalog/lib/catalog-api-types";

// ── Types ────────────────────────────────────────────

export interface SelectedSalesCode {
  salesCodeId: string;
  salesCodePrimaryId: string | null;
  title: string;
  shortName: string;
  salesGroupId: string;
  salesGroupName: string;
}

export interface AssignSalesCodeModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (code: SelectedSalesCode) => void;
  itemTitle?: string;
  companyId: string | null;
  shopId: string | null;
}

// ── Component ─────────────────────────────────────────

export const AssignSalesCodeModal = ({
  open,
  onClose,
  onSelect,
  itemTitle,
  companyId,
  shopId,
}: AssignSalesCodeModalProps) => {
  const t = useTranslations("catalog");
  const [search, setSearch] = useState("");
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const rightPanelRef = useRef<HTMLDivElement>(null);
  const groupRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const ready = companyId != null && shopId != null;

  const groupedQuery = { data: undefined as SalesCodeGroup[] | undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };
  const groups: SalesCodeGroup[] = groupedQuery.data ?? [];

  // Reset search + active group when modal opens
  useEffect(() => {
    if (open) {
      setSearch("");
      setActiveGroupId(groups[0]?._id ?? null);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Keyboard close
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && open) onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, open]);

  // Filtered view: search across all groups / codes
  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((g) => ({
        ...g,
        salesCodes: g.salesCodes.filter(
          (c) =>
            c.title.toLowerCase().includes(q) ||
            c.shortName.toLowerCase().includes(q) ||
            g.salesCodeGroup.toLowerCase().includes(q)
        ),
      }))
      .filter((g) => g.salesCodes.length > 0);
  }, [groups, search]);

  function scrollToGroup(groupId: string) {
    setActiveGroupId(groupId);
    const el = groupRefs.current[groupId];
    if (el && rightPanelRef.current) {
      rightPanelRef.current.scrollTo({ top: el.offsetTop - 8, behavior: "smooth" });
    }
  }

  function handleSelect(code: SalesCodeItem, group: SalesCodeGroup) {
    onSelect({
      salesCodeId: code.salesCodeId,
      salesCodePrimaryId: code.salesCodePrimaryId,
      title: code.title,
      shortName: code.shortName,
      salesGroupId: group._id,
      salesGroupName: group.salesCodeGroup,
    });
    onClose();
  }

  if (!open || typeof document === "undefined") return null;

  const title = itemTitle
    ? t("salesCodeModalTitleWithItem", { item: itemTitle })
    : t("salesCodeModalTitle");

  return createPortal(
    <div
      className="fixed inset-0 z-[10001] flex items-center justify-center bg-black/40"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="relative flex h-[580px] w-[900px] max-w-[95vw] flex-col overflow-hidden rounded-xl bg-white shadow-2xl dark:bg-navy-900"
        role="dialog"
        aria-modal="true"
        aria-labelledby="assign-sales-code-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-800 px-5 py-3.5 dark:border-navy-700 dark:bg-navy-950">
          <h2
            id="assign-sales-code-title"
            className="text-sm font-semibold text-white"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-slate-400 hover:text-white"
            aria-label={t("salesCodeModalClose")}
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Body: two-panel layout */}
        <div className="flex min-h-0 flex-1">
          {/* Left panel — Groups */}
          <div className="w-56 shrink-0 overflow-y-auto border-r border-slate-200 bg-slate-50 dark:border-navy-700 dark:bg-navy-950/60">
            <div className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {t("salesCodeGroupsLabel")}
            </div>
            {groupedQuery.isLoading ? (
              <p className="px-4 py-2 text-xs text-slate-400">{t("salesCodeLoading")}</p>
            ) : groups.map((group) => (
              <button
                key={group._id}
                type="button"
                onClick={() => scrollToGroup(group._id)}
                className={[
                  "flex w-full items-center justify-between px-4 py-2.5 text-left text-sm transition-colors",
                  activeGroupId === group._id
                    ? "bg-white font-medium text-slate-800 dark:bg-navy-800 dark:text-slate-100"
                    : "text-slate-600 hover:bg-white hover:text-slate-800 dark:text-slate-400 dark:hover:bg-navy-800 dark:hover:text-slate-200",
                ].join(" ")}
              >
                <span className="truncate">{group.salesCodeGroup}</span>
                <ChevronRight className="ml-1 h-3.5 w-3.5 shrink-0 text-slate-400" strokeWidth={1.5} />
              </button>
            ))}
          </div>

          {/* Right panel — Codes */}
          <div className="flex min-h-0 flex-1 flex-col">
            {/* Search */}
            <div className="border-b border-slate-200 px-4 py-2.5 dark:border-navy-700">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" strokeWidth={1.5} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t("salesCodeSearchPlaceholder")}
                  className="w-full rounded-md border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-700 placeholder-slate-400 focus:border-teal-600 focus:outline-none dark:border-navy-600 dark:bg-navy-800 dark:text-slate-200"
                />
              </div>
            </div>

            {/* Grouped codes list */}
            <div ref={rightPanelRef} className="flex-1 overflow-y-auto p-4">
              {groupedQuery.isLoading ? (
                <p className="text-sm text-slate-400">{t("salesCodeLoading")}</p>
              ) : filteredGroups.length === 0 ? (
                <p className="text-sm text-slate-400">{t("salesCodeNoResults")}</p>
              ) : (
                filteredGroups.map((group) => (
                  <div
                    key={group._id}
                    ref={(el) => { groupRefs.current[group._id] = el; }}
                    className="mb-4"
                  >
                    <h3 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                      {group.salesCodeGroup}
                    </h3>
                    <div className="space-y-1.5">
                      {group.salesCodes.map((code) => (
                        <button
                          key={code.salesCodeId}
                          type="button"
                          onClick={() => handleSelect(code, group)}
                          className="w-full rounded-md border border-slate-200 bg-white px-4 py-2.5 text-left text-sm text-slate-700 transition-colors hover:border-teal-400 hover:bg-teal-50 hover:text-teal-800 dark:border-navy-600 dark:bg-navy-800 dark:text-slate-200 dark:hover:border-teal-600 dark:hover:bg-teal-900/20 dark:hover:text-teal-300"
                        >
                          {code.shortName} - {code.title}
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-200 px-5 py-3 dark:border-navy-700">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-navy-600 dark:bg-navy-800 dark:text-slate-200 dark:hover:bg-navy-700"
          >
            {t("salesCodeModalCancel")}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
