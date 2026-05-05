"use client";

import { Search } from "lucide-react";

import { Button } from "@/shared/components/ui/button";

import { isLineItemSearchQueryActive } from "../hooks/use-line-item-search";
import type {
  ServiceAddCatalogRow,
  ServiceAddTypeFilter,
} from "../lib/service-add-line-types";

interface AddLinePopoverLabels {
  typeToSearchHint: string;
  chipAll: string;
  chipParts: string;
  chipLabor: string;
  chipFees: string;
  chipDiscounts: string;
  chipPartLookup: string;
  openFullPicker: string;
  searchError: string;
  onHand: (qty: number) => string;
}

interface AddLinePopoverProps {
  open: boolean;
  query: string;
  rows: ServiceAddCatalogRow[];
  highlightedIndex: number;
  typeFilter: ServiceAddTypeFilter;
  loading: boolean;
  errorMessage: string | null;
  labels: AddLinePopoverLabels;
  onPick: (row: ServiceAddCatalogRow) => void;
  onOpenFullPicker: () => void;
  onTypeFilterChange: (value: ServiceAddTypeFilter) => void;
  onOpenPartLookup: () => void;
}

const TYPE_FILTER_OPTIONS: Array<{ id: ServiceAddTypeFilter; labelKey: keyof AddLinePopoverLabels }> = [
  { id: "all", labelKey: "chipAll" },
  { id: "part", labelKey: "chipParts" },
  { id: "labor", labelKey: "chipLabor" },
  { id: "fee", labelKey: "chipFees" },
  { id: "discount", labelKey: "chipDiscounts" },
];

function getKindBadgeClass(kind: ServiceAddCatalogRow["catalogKind"]): string {
  if (kind === "part") {
    return "border border-slate-300 bg-slate-100 text-slate-800 dark:border-[#334155] dark:bg-[#1a2234] dark:text-slate-200";
  }
  if (kind === "fee") {
    return "border border-slate-400/90 bg-gradient-to-b from-slate-200/80 to-slate-300/70 text-slate-900 shadow-xs dark:border-[#475569] dark:from-[#243044] dark:to-[#1a2234] dark:text-slate-100 dark:shadow-none";
  }
  if (kind === "discount") {
    return "border border-slate-400/85 bg-gradient-to-b from-slate-100 to-slate-200/85 text-slate-900 shadow-xs dark:border-[#475569] dark:from-[#1e293b] dark:to-[#1a2234] dark:text-slate-100 dark:shadow-none";
  }
  return "border border-slate-300 bg-slate-100 text-slate-800 dark:border-[#334155] dark:bg-[#1a2234] dark:text-slate-200";
}

function formatRowValue(row: ServiceAddCatalogRow): string {
  if (row.catalogKind === "discount") {
    if (row.discountType === "percentage") {
      return `-${(row.discountValue ?? 0).toFixed(0)}%`;
    }
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format((row.discountValue ?? row.unitPrice) * -1);
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(row.unitPrice);
}

function renderRow(
  row: ServiceAddCatalogRow,
  index: number,
  highlightedIndex: number,
  labels: AddLinePopoverLabels,
  onPick: (row: ServiceAddCatalogRow) => void
) {
  const isHighlighted = index === highlightedIndex;

  return (
    <button
      key={`${row.catalogKind}:${row.id}:${index.toString()}`}
      type="button"
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => onPick(row)}
      className={`grid w-full grid-cols-[minmax(0,1fr)_auto] gap-3 rounded-lg border px-2.5 py-2 text-left transition-colors ${
        isHighlighted
          ? "border-slate-400 bg-slate-100 shadow-sm dark:border-teal-700/45 dark:bg-[#1e293b]"
          : "border-transparent bg-white hover:border-slate-200 hover:bg-slate-50 dark:bg-[#111827] dark:hover:border-[#243044] dark:hover:bg-[#1A2234]"
      }`}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">{row.title}</p>
          <span
            className={`inline-flex shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${getKindBadgeClass(row.catalogKind)}`}
          >
            {row.catalogKind}
          </span>
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          {row.code ? <span className="font-mono">{row.code}</span> : null}
          {row.brand ? <span>{row.brand}</span> : null}
          {typeof row.onHandQty === "number" ? <span>{labels.onHand(row.onHandQty)}</span> : null}
        </div>
      </div>
      <span className="shrink-0 font-mono text-sm font-semibold text-slate-800 dark:text-slate-200">
        {formatRowValue(row)}
      </span>
    </button>
  );
}

export const AddLinePopover = ({
  open,
  query,
  rows,
  highlightedIndex,
  typeFilter,
  loading,
  errorMessage,
  labels,
  onPick,
  onOpenFullPicker,
  onTypeFilterChange,
  onOpenPartLookup,
}: AddLinePopoverProps) => {
  if (!open) return null;

  const isSearchMode = isLineItemSearchQueryActive(query);

  return (
    <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-40 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-[#243044] dark:bg-[#111827]">
      <div className="mb-2 flex flex-wrap items-center gap-1">
        {TYPE_FILTER_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => onTypeFilterChange(option.id)}
            className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors ${
              option.id === typeFilter
                ? "border-slate-500 bg-slate-200 text-slate-900 shadow-xs dark:border-slate-500 dark:bg-[#243044] dark:text-slate-50"
                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-[#243044] dark:bg-[#0C1222] dark:text-slate-300"
            }`}
          >
            {labels[option.labelKey] as string}
          </button>
        ))}
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={onOpenPartLookup}
          className="rounded-full border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-100 dark:border-[#243044] dark:bg-[#0C1222] dark:text-slate-300 dark:hover:border-[#475569] dark:hover:bg-[#1a2234]"
        >
          {labels.chipPartLookup}
        </button>
      </div>

      {errorMessage ? (
        <div className="mb-2 rounded-lg border border-red-200 bg-red-50 px-2.5 py-2 text-xs text-red-700 dark:border-red-700/40 dark:bg-red-900/20 dark:text-red-300">
          {labels.searchError}
        </div>
      ) : null}

      <div className="max-h-72 space-y-1 overflow-y-auto pr-1">
        {loading ? (
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-600 dark:border-[#243044] dark:bg-[#1A2234] dark:text-slate-300">
            <Search className="h-3.5 w-3.5" strokeWidth={1.5} />
            Searching...
          </div>
        ) : isSearchMode ? (
          rows.length > 0 ? (
            rows.map((row, index) => renderRow(row, index, highlightedIndex, labels, onPick))
          ) : (
            <p className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-3 text-xs text-slate-500 dark:border-[#243044] dark:bg-[#1A2234] dark:text-slate-400">
              No matches found.
            </p>
          )
        ) : (
          <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50/80 px-2.5 py-3 text-xs text-slate-600 dark:border-[#243044] dark:bg-[#0C1222] dark:text-slate-400">
            {labels.typeToSearchHint}
          </p>
        )}
      </div>

      <div className="mt-2 border-t border-slate-200 pt-2 dark:border-[#243044]">
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start rounded-lg text-xs text-slate-600 dark:text-slate-300"
          onMouseDown={(event) => event.preventDefault()}
          onClick={onOpenFullPicker}
        >
          {labels.openFullPicker}
        </Button>
      </div>
    </div>
  );
};
