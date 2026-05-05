"use client"; // Client: search queries, portals, form context

// ── Imports ──────────────────────────────────────────

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Plus, Search, Trash2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useFormContext, useWatch } from "react-hook-form";

import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";

import type { CatalogItem, CatalogPartLookItem } from "@/features/catalog/lib/catalog-api-types";

import {
  makeEmptyBundleRow,
  type BundleCreateFormValues,
  type BundleSubItemRow,
} from "@/features/catalog/lib/bundle-create-schema";

// ── Types ─────────────────────────────────────────────

type BundleItemType = "part" | "partLookUp" | "labor" | "tire" | "hazmatFee";

export interface BundleSubItemsTableProps {
  disabled: boolean;
  companyId: string | null;
  shopId: string | null;
  partLookItems: CatalogPartLookItem[];
}

// ── Helpers ───────────────────────────────────────────

const TYPE_OPTIONS: Array<{ value: BundleItemType; labelKey: string }> = [
  { value: "part", labelKey: "bundleTypePart" },
  { value: "partLookUp", labelKey: "bundleTypePartLookup" },
  { value: "labor", labelKey: "bundleTypeLabor" },
  { value: "tire", labelKey: "bundleTypeTire" },
  { value: "hazmatFee", labelKey: "bundleTypeFee" },
];

function apiSearchType(uiType: string): "part" | "labor" | "tire" | "hazmatFee" {
  if (uiType === "labor") return "labor";
  if (uiType === "tire") return "tire";
  if (uiType === "hazmatFee") return "hazmatFee";
  return "part";
}

// ── Portal dropdown ───────────────────────────────────

interface PortalDropdownProps {
  anchorRef: React.RefObject<HTMLElement | null>;
  open: boolean;
  children: React.ReactNode;
}

function PortalDropdown({ anchorRef, open, children }: PortalDropdownProps) {
  const [rect, setRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    if (!open || !anchorRef.current) return;
    function update() {
      if (anchorRef.current) setRect(anchorRef.current.getBoundingClientRect());
    }
    update();
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [open, anchorRef]);

  if (!open || !rect || typeof document === "undefined") return null;

  return createPortal(
    <div
      style={{
        position: "fixed",
        top: rect.bottom + 4,
        left: rect.left,
        width: Math.max(rect.width, 260),
        zIndex: 99999,
      }}
      className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-xl dark:border-navy-600 dark:bg-navy-800"
    >
      {children}
    </div>,
    document.body
  );
}

// ── Internal: catalog-item search row ────────────────

function CatalogSearchInput({
  row,
  rowIdx,
  disabled,
  companyId,
  shopId,
}: {
  row: BundleSubItemRow;
  rowIdx: number;
  disabled: boolean;
  companyId: string | null;
  shopId: string | null;
}) {
  const t = useTranslations("catalog");
  const { setValue, control } = useFormContext<BundleCreateFormValues>();
  const subItems = useWatch({ control, name: "subItems" });

  const [searchText, setSearchText] = useState(row.title);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const anchorRef = useRef<HTMLInputElement>(null);
  const debouncedSearch = useDebouncedValue(searchText, 300);

  const rowTitle = row.title;
  useEffect(() => {
    if (rowTitle && searchText === "") setSearchText(rowTitle);
  }, [rowTitle, searchText]);

  const searchQuery = { data: undefined as CatalogItem[] | undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  const results: CatalogItem[] = searchQuery.data ?? [];

  function applyPatch(patch: Partial<BundleSubItemRow>) {
    const current = subItems[rowIdx];
    if (!current) return;
    const next = [...subItems];
    next[rowIdx] = { ...current, ...patch } as BundleSubItemRow;
    setValue("subItems", next, { shouldDirty: true });
  }

  function selectItem(item: CatalogItem) {
    const current = subItems[rowIdx];
    if (!current) return;
    const next = [...subItems];
    next[rowIdx] = {
      ...current,
      itemId: item._id,
      title: item.title ?? "",
      code: item.code ?? "",
      description: item.description ?? "",
      externalId: item.externalId ?? "",
      isTaxable: item.isTaxable ?? true,
      stocked: item.stocked ?? false,
      commissionable: item.commissionable ?? true,
      costEstimatedHours: item.costEstimatedHours ?? 0,
      displayHoursOnOrder: item.displayHoursOnOrder ?? true,
      displayDescOnOrder: item.displayDescOnOrder ?? true,
      qboItemRefId: item.qboItemRefId ?? "",
      cost: item.cost ?? 0,
      price: item.price ?? 0,
      category: typeof item.category === "object" && item.category !== null
        ? (item.category as Record<string, unknown>)
        : ({} as Record<string, unknown>),
      salesCode: typeof item.salesCode === "object" && item.salesCode !== null
        ? (item.salesCode as Record<string, unknown>)
        : ({} as Record<string, unknown>),
      tags: Array.isArray(item.tags) ? item.tags : [],
    } as BundleSubItemRow;
    setValue("subItems", next, { shouldDirty: true });
    setSearchText(item.title ?? "");
    setDropdownOpen(false);
  }

  useEffect(() => {
    if (!dropdownOpen) return;
    function onOutside(e: MouseEvent) {
      if (anchorRef.current && !anchorRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [dropdownOpen]);

  const inputBase =
    "w-full rounded border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-800 focus:border-teal-600 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60 dark:border-navy-600 dark:bg-navy-800 dark:text-slate-200";

  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" strokeWidth={1.5} />
      <input
        ref={anchorRef}
        type="text"
        value={searchText}
        disabled={disabled}
        placeholder={`${t("bundleSearchItem")} *`}
        autoComplete="off"
        onChange={(e) => {
          setSearchText(e.target.value);
          applyPatch({ itemId: "", title: e.target.value });
          setDropdownOpen(e.target.value.trim().length > 0);
        }}
        onFocus={() => { if (searchText.trim()) setDropdownOpen(true); }}
        className={`${inputBase} pl-7 pr-6`}
      />
      {searchText && (
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            setSearchText("");
            applyPatch({ itemId: "", title: "", cost: 0, price: 0 });
            setDropdownOpen(false);
          }}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded text-slate-400 hover:text-slate-600"
          aria-label={t("bundleClearItem")}
        >
          <X className="h-3 w-3" strokeWidth={1.5} />
        </button>
      )}

      <PortalDropdown anchorRef={anchorRef as React.RefObject<HTMLElement>} open={dropdownOpen && debouncedSearch.trim().length >= 1}>
        {searchQuery.isLoading ? (
          <p className="px-3 py-2 text-xs text-slate-400">{t("bundleSearching")}</p>
        ) : results.length === 0 ? (
          <p className="px-3 py-2 text-xs text-slate-400">{t("bundleNoResults")}</p>
        ) : (
          <ul className="max-h-52 overflow-y-auto">
            {results.map((item) => (
              <li key={item._id}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => selectItem(item)}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-navy-700"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-medium text-slate-800 dark:text-slate-200">
                      {item.title ?? item._id}
                    </span>
                    {item.code ? (
                      <span className="block truncate text-xs text-slate-400">{item.code}</span>
                    ) : null}
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block text-xs tabular-nums text-slate-500">${(item.price ?? 0).toFixed(2)}</span>
                    <span className="block text-xs text-slate-400">cost ${(item.cost ?? 0).toFixed(2)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </PortalDropdown>
    </div>
  );
}

// ── Internal: Part-Lookup terminology search ──────────

function PartLookupInput({
  row,
  rowIdx,
  disabled,
  partLookItems,
  autoOpen,
}: {
  row: BundleSubItemRow;
  rowIdx: number;
  disabled: boolean;
  partLookItems: CatalogPartLookItem[];
  autoOpen?: boolean;
}) {
  const t = useTranslations("catalog");
  const { setValue, control } = useFormContext<BundleCreateFormValues>();
  const subItems = useWatch({ control, name: "subItems" });

  const [search, setSearch] = useState(row.title);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const anchorRef = useRef<HTMLInputElement>(null);
  // Delay closing on blur so dropdown item clicks have time to fire first.
  const blurTimer = useRef<number | null>(null);

  const onDropdownConsumed = useRef(false);
  useEffect(() => {
    if (autoOpen && !onDropdownConsumed.current) {
      onDropdownConsumed.current = true;
      setDropdownOpen(true);
      setTimeout(() => anchorRef.current?.focus(), 0);
    }
    if (!autoOpen) {
      onDropdownConsumed.current = false;
    }
  }, [autoOpen]);

  const rowTitle = row.title;
  useEffect(() => {
    if (rowTitle && search === "") setSearch(rowTitle);
  }, [rowTitle, search]);

  const filtered = search.trim()
    ? partLookItems.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase())
      )
    : partLookItems;

  function openDropdown() {
    if (blurTimer.current != null) {
      window.clearTimeout(blurTimer.current);
      blurTimer.current = null;
    }
    setDropdownOpen(true);
  }

  function scheduleClose() {
    blurTimer.current = window.setTimeout(() => setDropdownOpen(false), 150);
  }

  function selectTerminology(item: CatalogPartLookItem) {
    if (blurTimer.current != null) {
      window.clearTimeout(blurTimer.current);
      blurTimer.current = null;
    }
    const current = subItems[rowIdx];
    if (!current) return;
    const next = [...subItems];
    next[rowIdx] = {
      ...current,
      itemId: item.partTerminologyID,
      title: item.name,
      code: item.partTerminologyID,
      description: "",
      cost: 0,
      price: 0,
    } as BundleSubItemRow;
    setValue("subItems", next, { shouldDirty: true });
    setSearch(item.name);
    setDropdownOpen(false);
  }

  const inputBase =
    "w-full rounded border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-800 focus:border-teal-600 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60 dark:border-navy-600 dark:bg-navy-800 dark:text-slate-200";

  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" strokeWidth={1.5} />
      <input
        ref={anchorRef}
        type="text"
        value={search}
        disabled={disabled}
        placeholder={`${t("bundleSearchPartLookup")} *`}
        autoComplete="off"
        onChange={(e) => { setSearch(e.target.value); openDropdown(); }}
        onFocus={openDropdown}
        onBlur={scheduleClose}
        className={`${inputBase} pl-7 pr-6`}
      />
      {search && (
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            setSearch("");
            const current = subItems[rowIdx];
            if (!current) return;
            const next = [...subItems];
            next[rowIdx] = { ...current, itemId: "", title: "", code: "" } as BundleSubItemRow;
            setValue("subItems", next, { shouldDirty: true });
            openDropdown();
          }}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded text-slate-400 hover:text-slate-600"
          aria-label={t("bundleClearItem")}
        >
          <X className="h-3 w-3" strokeWidth={1.5} />
        </button>
      )}

      <PortalDropdown anchorRef={anchorRef as React.RefObject<HTMLElement>} open={dropdownOpen}>
        {filtered.length === 0 ? (
          <p className="px-3 py-2 text-xs text-slate-400">{t("bundleNoResults")}</p>
        ) : (
          <ul className="max-h-52 overflow-y-auto">
            {filtered.map((item) => (
              <li key={item.partTerminologyID}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => selectTerminology(item)}
                  className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-navy-700"
                >
                  <span className="text-xs font-medium text-slate-800 dark:text-slate-200">{item.name}</span>
                  <span className="ml-2 text-xs text-slate-400">#{item.partTerminologyID}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </PortalDropdown>
    </div>
  );
}

// ── Internal: single sub-item row ─────────────────────

function SubItemRow({
  rowIdx,
  disabled,
  companyId,
  shopId,
  partLookItems,
}: {
  rowIdx: number;
  disabled: boolean;
  companyId: string | null;
  shopId: string | null;
  partLookItems: CatalogPartLookItem[];
}) {
  const t = useTranslations("catalog");
  const { setValue, control } = useFormContext<BundleCreateFormValues>();
  const subItems = useWatch({ control, name: "subItems" });
  const row = subItems[rowIdx];

  // Track whether the type was just switched to partLookUp so we can auto-open its dropdown
  const [justSwitchedToLookup, setJustSwitchedToLookup] = useState(false);
  const prevTypeRef = useRef<string | undefined>(row?.type);

  useEffect(() => {
    const prevType = prevTypeRef.current;
    const currentType = row?.type;
    if (currentType === "partLookUp" && prevType !== "partLookUp") {
      setJustSwitchedToLookup(true);
    } else if (currentType !== "partLookUp") {
      setJustSwitchedToLookup(false);
    }
    prevTypeRef.current = currentType;
  });

  if (!row) return null;

  function applyPatch(patch: Partial<BundleSubItemRow>) {
    const current = subItems[rowIdx];
    if (!current) return;
    const next = [...subItems];
    next[rowIdx] = { ...current, ...patch } as BundleSubItemRow;
    setValue("subItems", next, { shouldDirty: true });
  }

  function removeRow() {
    setValue("subItems", subItems.filter((_, i) => i !== rowIdx), { shouldDirty: true });
  }

  const totalCost = parseFloat((row.cost * row.count).toFixed(2));
  const netSubtotal = parseFloat((row.price * row.count).toFixed(2));
  const isPartLookup = row.type === "partLookUp";

  const inputBase =
    "w-full rounded border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-800 focus:border-teal-600 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60 dark:border-navy-600 dark:bg-navy-800 dark:text-slate-200";

  return (
    <tr className="border-b border-slate-100 dark:border-navy-700">
      {/* Type */}
      <td className="px-2 py-2 align-top">
        <div className="relative">
          <select
            value={row.type}
            onChange={(e) => {
              applyPatch({ type: e.target.value, itemId: "", title: "", code: "", cost: 0, price: 0 });
              // If switching away from partLookUp, clear auto-open flag
              if (e.target.value !== "partLookUp") setJustSwitchedToLookup(false);
            }}
            disabled={disabled}
            className="w-full appearance-none rounded border border-slate-200 bg-white py-1.5 pl-2 pr-6 text-xs text-slate-700 focus:border-teal-600 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:border-navy-600 dark:bg-navy-800 dark:text-slate-200"
          >
            {TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{t(opt.labelKey)}</option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" strokeWidth={1.5} />
        </div>
      </td>

      {/* Part/Service — different input per type */}
      <td className="px-2 py-2 align-top">
        {isPartLookup ? (
          <PartLookupInput
            row={row}
            rowIdx={rowIdx}
            disabled={disabled}
            partLookItems={partLookItems}
            autoOpen={justSwitchedToLookup}
          />
        ) : (
          <CatalogSearchInput
            row={row}
            rowIdx={rowIdx}
            disabled={disabled}
            companyId={companyId}
            shopId={shopId}
          />
        )}
      </td>

      {/* Description */}
      <td className="px-2 py-2 align-top">
        <input
          type="text"
          value={row.description}
          onChange={(e) => applyPatch({ description: e.target.value })}
          disabled={disabled}
          placeholder={t("bundleDescPlaceholder")}
          className={inputBase}
        />
      </td>

      {/* Unit Cost */}
      <td className="px-2 py-2 align-top">
        <input
          type="number" min={0} step="0.01"
          value={row.cost}
          onChange={(e) => applyPatch({ cost: parseFloat(e.target.value) || 0 })}
          disabled={disabled || isPartLookup}
          className={`${inputBase} text-right`}
        />
      </td>

      {/* Unit Price */}
      <td className="px-2 py-2 align-top">
        <input
          type="number" min={0} step="0.01"
          value={row.price}
          onChange={(e) => applyPatch({ price: parseFloat(e.target.value) || 0 })}
          disabled={disabled || isPartLookup}
          className={`${inputBase} text-right`}
        />
      </td>

      {/* Qty */}
      <td className="px-2 py-2 align-top">
        <input
          type="number" min={1} step="1"
          value={row.count}
          onChange={(e) => applyPatch({ count: Math.max(1, parseInt(e.target.value) || 1) })}
          disabled={disabled}
          className={`${inputBase} text-right`}
        />
      </td>

      {/* Cost (read-only) */}
      <td className="px-2 py-2 align-middle text-right text-xs tabular-nums text-slate-600 dark:text-slate-300">
        ${totalCost.toFixed(2)}
      </td>

      {/* Amount (read-only) */}
      <td className="px-2 py-2 align-middle text-right text-xs tabular-nums text-slate-600 dark:text-slate-300">
        ${netSubtotal.toFixed(2)}
      </td>

      {/* Remove */}
      <td className="px-2 py-2 align-middle">
        <button
          type="button"
          onClick={removeRow}
          disabled={disabled}
          aria-label={t("bundleRemoveRow")}
          className="rounded p-1 text-slate-300 hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-600 dark:hover:bg-red-950/30"
        >
          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
        </button>
      </td>
    </tr>
  );
}

// ── Component ─────────────────────────────────────────
// Exceeds 200 lines: this file owns three tightly-coupled internals
// (PortalDropdown, CatalogSearchInput / PartLookupInput, SubItemRow) plus the
// table shell. Splitting them across files would force re-export churn for
// types that are private to the bundle sub-items editor.
export const BundleSubItemsTable = ({
  disabled,
  companyId,
  shopId,
  partLookItems,
}: BundleSubItemsTableProps) => {
  const t = useTranslations("catalog");
  const { setValue, control } = useFormContext<BundleCreateFormValues>();
  const subItems = useWatch({ control, name: "subItems" });

  const totalCostAll = subItems.reduce((a, si) => a + si.cost * si.count, 0);
  const totalAmountAll = subItems.reduce((a, si) => a + si.price * si.count, 0);

  const thClass =
    "border-b border-slate-200 bg-slate-50 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 whitespace-nowrap dark:border-navy-600 dark:bg-navy-900/60 dark:text-slate-400";
  const thRight = `${thClass} text-right`;

  return (
    <div className="rounded-lg border border-slate-200 dark:border-navy-600">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm" style={{ tableLayout: "fixed", minWidth: "780px" }}>
          <colgroup>
            <col style={{ width: "120px" }} />
            <col style={{ width: "160px" }} />
            <col style={{ width: "110px" }} />
            <col style={{ width: "80px" }} />
            <col style={{ width: "80px" }} />
            <col style={{ width: "55px" }} />
            <col style={{ width: "70px" }} />
            <col style={{ width: "70px" }} />
            <col style={{ width: "32px" }} />
          </colgroup>
          <thead>
            <tr>
              <th scope="col" className={thClass}>{t("bundleColType")}</th>
              <th scope="col" className={thClass}>{t("bundleColPartService")}</th>
              <th scope="col" className={thClass}>{t("bundleColDescription")}</th>
              <th scope="col" className={thRight}>{t("bundleColUnitCost")}</th>
              <th scope="col" className={thRight}>{t("bundleColUnitPrice")}</th>
              <th scope="col" className={thRight}>{t("bundleColQty")}</th>
              <th scope="col" className={thRight}>{t("bundleColCost")}</th>
              <th scope="col" className={thRight}>{t("bundleColAmount")}</th>
              <th scope="col" className={thClass} aria-label={t("bundleColRemove")} />
            </tr>
          </thead>
          <tbody>
            {subItems.map((_, idx) => (
              <SubItemRow
                key={subItems[idx]?.rowId ?? idx}
                rowIdx={idx}
                disabled={disabled}
                companyId={companyId}
                shopId={shopId}
                partLookItems={partLookItems}
              />
            ))}
          </tbody>
          {subItems.length > 0 && (
            <tfoot>
              <tr className="border-t-2 border-slate-200 dark:border-navy-600">
                <td colSpan={6} className="px-2 py-2 text-right text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {t("bundleTotals")}
                </td>
                <td className="px-2 py-2 text-right text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                  ${totalCostAll.toFixed(2)}
                </td>
                <td className="px-2 py-2 text-right text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                  ${totalAmountAll.toFixed(2)}
                </td>
                <td />
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      <div className="border-t border-slate-100 px-3 py-2 dark:border-navy-700">
        <button
          type="button"
          onClick={() => setValue("subItems", [...subItems, makeEmptyBundleRow()], { shouldDirty: true })}
          disabled={disabled}
          className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs font-medium text-teal-700 hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-50 dark:text-teal-400 dark:hover:bg-teal-900/20"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2} />
          {t("bundleAddItem")}
        </button>
      </div>
    </div>
  );
};
