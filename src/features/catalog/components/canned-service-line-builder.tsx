"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";

import { Button } from "@/shared/components/ui/button";
import { formatCurrency } from "@/shared/lib/format-currency";
import { ServiceAddCommandPalette } from "@/features/repair-orders/components/service-add-command-palette";
import { ServiceAddLineRow } from "@/features/repair-orders/components/service-add-line-row";
import type { ServiceAddCatalogRow, ServiceAddTypeFilter } from "@/features/repair-orders/lib/service-add-line-types";

import type { CannedServiceBuilderLine } from "@/features/catalog/lib/canned-service-builder";

interface CannedServiceLineBuilderLabels {
  title: string;
  helper: string;
  serviceName: string;
  lineType: string;
  lineQty: string;
  linePrice: string;
  lineSubtotal: string;
  lineDelete: string;
  empty: string;
  searchPlaceholder: string;
  cmdkHint: string;
  typeToSearchHint: string;
  chipAll: string;
  chipParts: string;
  chipLabor: string;
  chipFees: string;
  chipDiscounts: string;
  chipPartLookup?: string;
  openFullPicker: string;
  searchError: string;
  addTireQuote: string;
  addTireStorage: string;
  addDiscount: string;
  addRoFee: string;
  comingSoon: string;
  onHand: (qty: number) => string;
  paletteTitle: string;
  palettePlaceholder: string;
  paletteEmpty: string;
  paletteLoading: string;
  paletteClose: string;
  paletteVehicleHeader: (context: string) => string;
}

interface CannedServiceLineBuilderProps {
  locale: string;
  labels: CannedServiceLineBuilderLabels;
  lines: CannedServiceBuilderLine[];
  query: string;
  onQueryChange: (value: string) => void;
  typeFilter: ServiceAddTypeFilter;
  onTypeFilterChange: (value: ServiceAddTypeFilter) => void;
  searchRows: ServiceAddCatalogRow[];
  searchLoading: boolean;
  searchErrorMessage: string | null;
  onAddCatalogRow: (row: ServiceAddCatalogRow) => void;
  onUpdateLine: (
    lineId: string,
    patch: Partial<Pick<CannedServiceBuilderLine, "count" | "price" | "discountValue">>
  ) => void;
  onRemoveLine: (lineId: string) => void;
  onComingSoonAction: () => void;
}

function lineTypeBadge(type: string): string {
  if (type === "hazmatFee") return "FEE";
  if (type === "discount") return "DISCOUNT";
  return type.toUpperCase();
}

function lineSubtotal(price: number, count: number): number {
  return Math.round(price * count * 100) / 100;
}

function lineDisplaySubtotal(line: CannedServiceBuilderLine): number {
  if (line.type === "discount") {
    return line.discountType === "value" ? (line.discountValue ?? line.price) * -1 : 0;
  }
  return lineSubtotal(line.price, line.count);
}

export const CannedServiceLineBuilder = ({
  locale,
  labels,
  lines,
  query,
  onQueryChange,
  typeFilter,
  onTypeFilterChange,
  searchRows,
  searchLoading,
  searchErrorMessage,
  onAddCatalogRow,
  onUpdateLine,
  onRemoveLine,
  onComingSoonAction,
}: CannedServiceLineBuilderProps) => {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const total = lines.reduce((sum, line) => sum + lineDisplaySubtotal(line), 0);

  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{labels.title}</h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{labels.helper}</p>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white dark:border-navy-600 dark:bg-navy-900">
        <div className="p-3">
          <ServiceAddLineRow
            serviceName={labels.serviceName}
            query={query}
            rows={searchRows}
            loading={searchLoading}
            errorMessage={searchErrorMessage}
            typeFilter={typeFilter}
            labels={{
              placeholder: labels.searchPlaceholder,
              cmdkHint: labels.cmdkHint,
              typeToSearchHint: labels.typeToSearchHint,
              chipAll: labels.chipAll,
              chipParts: labels.chipParts,
              chipLabor: labels.chipLabor,
              chipFees: labels.chipFees,
              chipDiscounts: labels.chipDiscounts,
              chipPartLookup: labels.chipPartLookup ?? "",
              openFullPicker: labels.openFullPicker,
              searchError: labels.searchError,
              addTireQuote: labels.addTireQuote,
              addTireStorage: labels.addTireStorage,
              addDiscount: labels.addDiscount,
              addRoFee: labels.addRoFee,
              comingSoon: labels.comingSoon,
              onHand: labels.onHand,
            }}
            onFocus={() => undefined}
            onQueryChange={onQueryChange}
            onPick={onAddCatalogRow}
            onTypeFilterChange={onTypeFilterChange}
            onOpenPalette={() => setPaletteOpen(true)}
            onOpenTireQuote={onComingSoonAction}
            onOpenPartLookup={onComingSoonAction}
            onOverflowOpen={() => undefined}
            onOverflowPick={() => onComingSoonAction()}
          />
        </div>

        {lines.length === 0 ? (
          <p className="border-t border-slate-100 px-3 py-4 text-sm text-slate-500 dark:border-navy-700 dark:text-slate-400">
            {labels.empty}
          </p>
        ) : (
          <div className="overflow-x-auto border-t border-slate-100 dark:border-navy-700">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500 dark:bg-navy-800 dark:text-slate-400">
                  <th className="px-3 py-2">{labels.title}</th>
                  <th className="px-3 py-2">{labels.lineType}</th>
                  <th className="px-3 py-2">{labels.lineQty}</th>
                  <th className="px-3 py-2">{labels.linePrice}</th>
                  <th className="px-3 py-2">{labels.lineSubtotal}</th>
                  <th className="px-3 py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-navy-700">
                {lines.map((line) => (
                  <tr key={line.clientId}>
                    <td className="px-3 py-2">
                      <p className="font-medium text-slate-900 dark:text-slate-100">{line.title}</p>
                      {line.code ? (
                        <p className="text-xs text-slate-500 dark:text-slate-400">{line.code}</p>
                      ) : null}
                    </td>
                    <td className="px-3 py-2 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {lineTypeBadge(line.type)}
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        min={0}
                        step="0.1"
                        value={line.count}
                        disabled={line.type === "discount"}
                        onChange={(event) => onUpdateLine(line.clientId, { count: Number(event.target.value) || 0 })}
                        className="h-8 w-20 rounded border border-slate-200 bg-white px-2 text-sm text-slate-900 dark:border-navy-600 dark:bg-navy-900 dark:text-slate-100"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={line.type === "discount" ? (line.discountValue ?? line.price) : line.price}
                        onChange={(event) => {
                          const nextValue = Number(event.target.value) || 0;
                          onUpdateLine(
                            line.clientId,
                            line.type === "discount"
                              ? {
                                  discountValue: nextValue,
                                  price: line.discountType === "value" ? nextValue : 0,
                                }
                              : { price: nextValue }
                          );
                        }}
                        className="h-8 w-28 rounded border border-slate-200 bg-white px-2 text-sm text-slate-900 dark:border-navy-600 dark:bg-navy-900 dark:text-slate-100"
                      />
                    </td>
                    <td className="px-3 py-2 font-mono text-xs text-slate-800 dark:text-slate-200">
                      {line.type === "discount"
                        ? line.discountType === "percentage"
                          ? `-${(line.discountValue ?? 0).toFixed(0)}%`
                          : formatCurrency((line.discountValue ?? line.price) * -1, locale)
                        : formatCurrency(lineSubtotal(line.price, line.count), locale)}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        iconOnly
                        onClick={() => onRemoveLine(line.clientId)}
                        aria-label={labels.lineDelete}
                        title={labels.lineDelete}
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-slate-100 px-3 py-2 text-sm dark:border-navy-700">
          <span className="text-slate-500 dark:text-slate-400">{labels.lineSubtotal}</span>
          <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
            {formatCurrency(total, locale)}
          </span>
        </div>
      </div>

      <ServiceAddCommandPalette
        open={paletteOpen}
        query={query}
        rows={searchRows}
        loading={searchLoading}
        typeFilter={typeFilter}
        vehicleContext={null}
        labels={{
          title: labels.paletteTitle,
          placeholder: labels.palettePlaceholder,
          empty: labels.paletteEmpty,
          loading: labels.paletteLoading,
          close: labels.paletteClose,
          vehicleHeader: labels.paletteVehicleHeader,
          chipAll: labels.chipAll,
          chipParts: labels.chipParts,
          chipLabor: labels.chipLabor,
          chipFees: labels.chipFees,
          chipDiscounts: labels.chipDiscounts,
        }}
        onClose={() => setPaletteOpen(false)}
        onQueryChange={onQueryChange}
        onPick={(row) => {
          onAddCatalogRow(row);
          setPaletteOpen(false);
        }}
        onTypeFilterChange={onTypeFilterChange}
      />
    </section>
  );
};
