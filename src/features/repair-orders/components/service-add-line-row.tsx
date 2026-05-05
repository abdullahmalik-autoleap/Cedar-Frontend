"use client";

import { forwardRef, useMemo, useState } from "react";
import { Ellipsis, PlusCircle, Search } from "lucide-react";

import { Input } from "@/shared/components/ui/input";

import { AddLinePopover } from "./add-line-popover";
import { ServiceAddOverflowMenu } from "./service-add-overflow-menu";
import { isLineItemSearchQueryActive } from "../hooks/use-line-item-search";
import type {
  ServiceAddCatalogRow,
  ServiceAddTypeFilter,
} from "../lib/service-add-line-types";

interface ServiceAddLineRowLabels {
  placeholder: string;
  cmdkHint: string;
  chipAll: string;
  chipParts: string;
  chipLabor: string;
  chipFees: string;
  chipDiscounts: string;
  chipPartLookup: string;
  openFullPicker: string;
  searchError: string;
  /** Shown when the popover is open but the user has not typed enough for catalog search yet. */
  typeToSearchHint: string;
  addTireQuote: string;
  addTireStorage: string;
  addDiscount: string;
  addRoFee: string;
  comingSoon: string;
  onHand: (qty: number) => string;
}

interface ServiceAddLineRowProps {
  serviceName: string;
  query: string;
  rows: ServiceAddCatalogRow[];
  loading: boolean;
  errorMessage: string | null;
  typeFilter: ServiceAddTypeFilter;
  labels: ServiceAddLineRowLabels;
  onFocus: () => void;
  onQueryChange: (value: string) => void;
  onPick: (row: ServiceAddCatalogRow) => void;
  onTypeFilterChange: (value: ServiceAddTypeFilter) => void;
  onOpenPalette: (via: "kbd" | "link") => void;
  onOpenTireQuote: () => void;
  onOpenPartLookup: () => void;
  onOverflowOpen: () => void;
  onOverflowPick: (action: "tire_quote" | "tire_storage" | "discount" | "ro_fee") => void;
}

function flattenSuggestionRows(input: {
  query: string;
  rows: ServiceAddCatalogRow[];
}): ServiceAddCatalogRow[] {
  if (!isLineItemSearchQueryActive(input.query)) {
    return [];
  }
  return input.rows;
}

function cycleTypeFilter(filter: ServiceAddTypeFilter): ServiceAddTypeFilter {
  if (filter === "all") return "part";
  if (filter === "part") return "labor";
  if (filter === "labor") return "fee";
  if (filter === "fee") return "discount";
  return "all";
}

export const ServiceAddLineRow = forwardRef<HTMLInputElement, ServiceAddLineRowProps>(
  (
    {
      serviceName,
      query,
      rows,
      loading,
      errorMessage,
      typeFilter,
      labels,
    onFocus,
    onQueryChange,
    onPick,
    onTypeFilterChange,
    onOpenPalette,
    onOpenTireQuote,
    onOpenPartLookup,
    onOverflowOpen,
    onOverflowPick,
  },
    ref
  ) => {
    const [isPopoverOpen, setIsPopoverOpen] = useState(false);
    const [isOverflowOpen, setIsOverflowOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(0);

    const flattenedRows = useMemo(
      () => flattenSuggestionRows({ query, rows }),
      [query, rows]
    );

    const placeholderTemplate = labels.placeholder.includes("{service}")
      ? labels.placeholder
      : "Add part, labor, fee, or discount to {service}...";
    const placeholder = placeholderTemplate.replace("{service}", serviceName);

    return (
      <div className="relative rounded-b-lg border-t border-dashed border-slate-200 px-2 py-2 dark:border-[#243044]">
        <div className="grid items-center gap-2 sm:grid-cols-[minmax(0,1fr)_2rem]">
          <Input
            ref={ref}
            value={query}
            onFocus={() => {
              setIsPopoverOpen(true);
              onFocus();
            }}
            onBlur={() => {
              setTimeout(() => {
                setIsPopoverOpen(false);
                setIsOverflowOpen(false);
              }, 120);
            }}
            onChange={(event) => {
              const value = event.target.value;
              const match = /^([plfd]):\s*(.*)$/i.exec(value.trim());
              if (match) {
                const prefix = (match[1] ?? "").toLowerCase();
                if (prefix === "p") onTypeFilterChange("part");
                if (prefix === "l") onTypeFilterChange("labor");
                if (prefix === "f") onTypeFilterChange("fee");
                if (prefix === "d") onTypeFilterChange("discount");
                onQueryChange(match[2] ?? "");
                setIsPopoverOpen(true);
                return;
              }

              onQueryChange(value);
              setIsPopoverOpen(true);
            }}
            onKeyDown={(event) => {
              if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
                event.preventDefault();
                onOpenPalette("kbd");
                return;
              }

              if (event.key === "ArrowDown") {
                event.preventDefault();
                setIsPopoverOpen(true);
                setHighlightedIndex((previous) =>
                  Math.min(previous + 1, Math.max(flattenedRows.length - 1, 0))
                );
                return;
              }

              if (event.key === "ArrowUp") {
                event.preventDefault();
                setIsPopoverOpen(true);
                setHighlightedIndex((previous) => Math.max(previous - 1, 0));
                return;
              }

              if (event.key === "Enter") {
                if (flattenedRows.length === 0) return;
                event.preventDefault();
                const row = flattenedRows[highlightedIndex];
                if (!row) return;
                onPick(row);
                return;
              }

              if (event.key === "Tab") {
                event.preventDefault();
                onTypeFilterChange(cycleTypeFilter(typeFilter));
                return;
              }

              if (event.key === "Escape") {
                if (query.trim().length > 0) {
                  event.preventDefault();
                  onQueryChange("");
                  return;
                }
                const target = event.currentTarget;
                setIsPopoverOpen(false);
                setTimeout(() => target.blur(), 0);
              }
            }}
            placeholder={`${placeholder} ${labels.cmdkHint}`}
            leftIcon={<Search className="h-4 w-4" strokeWidth={1.5} />}
            rightIcon={<PlusCircle className="h-4 w-4 text-slate-400" strokeWidth={1.5} />}
            className="bg-white dark:bg-[#0C1222]"
          />

          <div className="relative">
            <button
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                const nextOpen = !isOverflowOpen;
                setIsOverflowOpen(nextOpen);
                if (nextOpen) {
                  onOverflowOpen();
                }
              }}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 dark:border-[#243044] dark:bg-[#0C1222] dark:text-slate-300 dark:hover:bg-[#1A2234]"
              aria-label="More add actions"
            >
              <Ellipsis className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <ServiceAddOverflowMenu
              open={isOverflowOpen}
              labels={{
                addTireQuote: labels.addTireQuote,
                addTireStorage: labels.addTireStorage,
                addDiscount: labels.addDiscount,
                addRoFee: labels.addRoFee,
                comingSoon: labels.comingSoon,
              }}
              onClose={() => setIsOverflowOpen(false)}
              onOpenTireQuote={onOpenTireQuote}
              onPickAction={onOverflowPick}
            />
          </div>
        </div>

        <AddLinePopover
          open={isPopoverOpen}
          query={query}
          rows={rows}
          highlightedIndex={highlightedIndex}
          typeFilter={typeFilter}
          loading={loading}
          errorMessage={errorMessage}
          labels={{
            typeToSearchHint: labels.typeToSearchHint,
            chipAll: labels.chipAll,
            chipParts: labels.chipParts,
            chipLabor: labels.chipLabor,
            chipFees: labels.chipFees,
            chipDiscounts: labels.chipDiscounts,
            chipPartLookup: labels.chipPartLookup,
            openFullPicker: labels.openFullPicker,
            searchError: labels.searchError,
            onHand: labels.onHand,
          }}
          onPick={onPick}
          onOpenFullPicker={() => onOpenPalette("link")}
          onTypeFilterChange={onTypeFilterChange}
          onOpenPartLookup={onOpenPartLookup}
        />
      </div>
    );
  }
);

ServiceAddLineRow.displayName = "ServiceAddLineRow";
