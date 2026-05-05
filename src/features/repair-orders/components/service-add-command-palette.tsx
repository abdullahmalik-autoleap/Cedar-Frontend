"use client";

import { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { Search, X } from "lucide-react";

import { Input } from "@/shared/components/ui/input";

import type {
  ServiceAddCatalogRow,
  ServiceAddTypeFilter,
} from "../lib/service-add-line-types";

interface ServiceAddCommandPaletteLabels {
  title: string;
  placeholder: string;
  empty: string;
  loading: string;
  close: string;
  vehicleHeader: (context: string) => string;
  chipAll: string;
  chipParts: string;
  chipLabor: string;
  chipFees: string;
  chipDiscounts: string;
}

interface ServiceAddCommandPaletteProps {
  open: boolean;
  query: string;
  rows: ServiceAddCatalogRow[];
  loading: boolean;
  typeFilter: ServiceAddTypeFilter;
  vehicleContext: string | null;
  labels: ServiceAddCommandPaletteLabels;
  onClose: () => void;
  onQueryChange: (value: string) => void;
  onPick: (row: ServiceAddCatalogRow) => void;
  onTypeFilterChange: (value: ServiceAddTypeFilter) => void;
}

const TYPE_FILTER_OPTIONS: Array<{ id: ServiceAddTypeFilter; label: keyof ServiceAddCommandPaletteLabels }> = [
  { id: "all", label: "chipAll" },
  { id: "part", label: "chipParts" },
  { id: "labor", label: "chipLabor" },
  { id: "fee", label: "chipFees" },
  { id: "discount", label: "chipDiscounts" },
];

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

export const ServiceAddCommandPalette = ({
  open,
  query,
  rows,
  loading,
  typeFilter,
  vehicleContext,
  labels,
  onClose,
  onQueryChange,
  onPick,
  onTypeFilterChange,
}: ServiceAddCommandPaletteProps) => {
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, open]);

  const titleSuffix = useMemo(() => {
    if (!vehicleContext) return null;
    return labels.vehicleHeader(vehicleContext);
  }, [labels, vehicleContext]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 py-12">
      <button
        type="button"
        aria-label={labels.close}
        className="absolute inset-0"
        onClick={onClose}
      />

      <div className="relative z-10 flex w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-[#243044] dark:bg-[#111827]">
        <div className="flex items-start justify-between border-b border-slate-200 px-4 py-3 dark:border-[#243044]">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{labels.title}</h2>
            {titleSuffix ? (
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{titleSuffix}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 p-1 text-slate-500 transition-colors hover:bg-slate-100 dark:border-[#243044] dark:text-slate-300 dark:hover:bg-[#1A2234]"
            aria-label={labels.close}
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="border-b border-slate-200 px-4 py-3 dark:border-[#243044]">
          <Input
            autoFocus
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder={labels.placeholder}
            leftIcon={<Search className="h-4 w-4" strokeWidth={1.5} />}
          />
          <div className="mt-2 flex flex-wrap gap-1">
            {TYPE_FILTER_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => onTypeFilterChange(option.id)}
                className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  option.id === typeFilter
                    ? "border-teal-300 bg-teal-50 text-teal-700 dark:border-teal-700 dark:bg-teal-900/30 dark:text-teal-300"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-[#243044] dark:bg-[#0C1222] dark:text-slate-300"
                }`}
              >
                {labels[option.label] as string}
              </button>
            ))}
          </div>
        </div>

        <div className="max-h-[55vh] overflow-y-auto px-4 py-3">
          {loading ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">{labels.loading}</p>
          ) : rows.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">{labels.empty}</p>
          ) : (
            <div className="space-y-2">
              {rows.map((row) => (
                <button
                  key={`${row.catalogKind}:${row.id}`}
                  type="button"
                  onClick={() => onPick(row)}
                  className="grid w-full grid-cols-[minmax(0,1fr)_auto] gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left transition-colors hover:border-teal-300 hover:bg-teal-50 dark:border-[#243044] dark:bg-[#1A2234] dark:hover:border-teal-700 dark:hover:bg-teal-900/20"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {row.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {row.catalogKind.toUpperCase()}
                      {row.code ? ` • ${row.code}` : ""}
                      {row.brand ? ` • ${row.brand}` : ""}
                    </p>
                  </div>
                  <span className="font-mono text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {formatRowValue(row)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
