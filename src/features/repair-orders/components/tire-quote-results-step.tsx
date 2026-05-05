"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { Check, ChevronDown, ChevronUp, Minus, Plus, Zap } from "lucide-react";

import { formatCurrency } from "@/shared/lib/format-currency";

import type {
  NormalizedTireRecord,
  TireCatalogSource,
  TireLookupFilterOptions,
} from "../lib/mock-types";

import {
  applyClientFilters,
  isLocalImmediate,
  tireQuoteActiveFilterCount,
  type TireQuoteResultFilters,
} from "../lib/tire-quote-result-filters";

import { TireQuoteFilterSidebar } from "./tire-quote-filter-sidebar";

export type { TireQuoteResultFilters };

export interface TireQuoteResultsStepLabels {
  quickShip: string;
  quickShipHint: string;
  filtersPanel: string;
  filterSource: string;
  filterBrand: string;
  filterSeason: string;
  filterSpeedRating: string;
  filterLoadIndex: string;
  filterAvailability: string;
  filterAvailabilityScope: string;
  filterArrivalWindow: string;
  filterSupplierType: string;
  filterMinQuantity: string;
  allOption: string;
  inStockOption: string;
  primarySupplierOnly: string;
  availabilityScopeInStore: string;
  availabilityScopeConnectedStore: string;
  availabilityScopePrimarySupplier: string;
  availabilityScopeOtherSupplier: string;
  arrivalNow: string;
  arrivalToday: string;
  arrivalTomorrow: string;
  arrivalTwoDays: string;
  arrivalThreePlusDays: string;
  sourceLocal: string;
  sourceTireHub: string;
  sourceTireConnect: string;
  searchingSource: string;
  resultsCount: string;
  emptyState: string;
  loading: string;
  sortLabel: string;
  sortByPrice: string;
  sortByAvailability: string;
  sortByBrand: string;
  sortByBestAvailability: string;
  sortByFastestArrival: string;
  sortByPrimarySupplier: string;
  clearFilters: string;
  filtersActive: string;
  showAllBrands: string;
  showFewerBrands: string;
  qtyAny: string;
  channelInStore: string;
  channelConnectedStores: string;
  channelPrimarySupplier: string;
  channelOtherSuppliers: string;
  arrivalPrefix: string;
  expandAvailability: string;
  collapseAvailability: string;
  availabilityInStock: string;
  availabilityLimited: string;
  availabilityOutOfStock: string;
  availabilityUnknown: string;
  leadTimeTwoDays: string;
  leadTimeThreePlusDays: string;
  leadTimeFromWarehouse: string;
  availableNow: string;
  estDelivery: string;
  qtyPlus: string;
  quantityLabel: string;
  addLabel: string;
  removeLabel: string;
  priceLabel: string;
  noImagePlaceholder: string;
  speedRatingPrefix: string;
  qtyDecreaseLabel: string;
  qtyIncreaseLabel: string;
  availabilityDetailSeparator: string;
  formatAvailPreviewAt: (channel: string, qty: number, name: string) => string;
  formatAvailPreviewFrom: (channel: string, qty: number, name: string) => string;
  formatAvailOtherTotals: (channel: string, total: number) => string;
  formatAvailFullRow: (channel: string, qty: number, name: string, detail: string) => string;
}

interface TireQuoteResultsStepProps {
  labels: TireQuoteResultsStepLabels;
  records: NormalizedTireRecord[];
  filters: TireQuoteResultFilters;
  defaultFilters: TireQuoteResultFilters;
  filterOptions: TireLookupFilterOptions | null;
  seasons: string[];
  availableSources: TireCatalogSource[];
  sourceLoading: Record<TireCatalogSource, boolean>;
  loading: boolean;
  errorMessage: string | null;
  selectedKeys: Set<string>;
  selectedQuantities: Record<string, number>;
  getRecordKey: (record: NormalizedTireRecord) => string;
  onFiltersChange: (next: TireQuoteResultFilters) => void;
  onToggleTire: (record: NormalizedTireRecord) => void;
  onChangeQuantity: (recordKey: string, quantity: number) => void;
}

function parseDateMs(value: string): number | null {
  if (!value) return null;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function seasonBadgeClass(season: string | undefined): string {
  const base = "inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium";
  const normalized = (season ?? "").toLowerCase();
  if (normalized.includes("all") || normalized.includes("season")) {
    return `${base} bg-green-50 text-green-700`;
  }
  if (normalized.includes("winter") || normalized.includes("snow")) {
    return `${base} bg-blue-50 text-blue-700`;
  }
  if (normalized.includes("summer") || normalized.includes("performance")) {
    return `${base} bg-amber-50 text-amber-700`;
  }
  return `${base} bg-slate-100 text-slate-600`;
}

const RESULT_SKELETON_COUNT = 5;

function sourceBadgeClass(source: TireCatalogSource): string {
  const base = "inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium";
  if (source === "local") return `${base} bg-teal-50 text-teal-700`;
  if (source === "tireHub") return `${base} bg-amber-50 text-amber-700`;
  return `${base} bg-violet-50 text-violet-700`;
}

function sourceLabel(source: TireCatalogSource, labels: TireQuoteResultsStepLabels): string {
  if (source === "local") return labels.sourceLocal;
  if (source === "tireHub") return labels.sourceTireHub;
  return labels.sourceTireConnect;
}

function availabilityDotClass(totalQuantity: number): string {
  if (totalQuantity >= 5) return "h-1.5 w-1.5 rounded-full bg-green-600";
  if (totalQuantity > 0) return "h-1.5 w-1.5 rounded-full bg-amber-500";
  return "h-1.5 w-1.5 rounded-full bg-slate-400";
}

function availabilityLabel(record: NormalizedTireRecord, labels: TireQuoteResultsStepLabels): string {
  const quantity = record.inventory.totalQuantity;
  if (quantity >= 5) return labels.availabilityInStock.replace("__COUNT__", String(quantity));
  if (quantity > 0) return labels.availabilityLimited.replace("__COUNT__", String(quantity));
  if (record.availability.length > 0) return labels.availabilityUnknown;
  return labels.availabilityOutOfStock;
}

function availabilityLeadTime(record: NormalizedTireRecord, labels: TireQuoteResultsStepLabels): string {
  const warehouse = [...record.inventory.warehouses]
    .filter((item) => item.quantity > 0)
    .sort((left, right) => {
      if (left.distanceMiles === 0 && right.distanceMiles > 0) return 1;
      if (right.distanceMiles === 0 && left.distanceMiles > 0) return -1;
      return left.distanceMiles - right.distanceMiles;
    })[0];
  const leadTime = record.inventory.nearestLeadTime;
  if (!warehouse || !leadTime) return "";

  const leadTimeText =
    leadTime === "UpToTwoDays"
      ? labels.leadTimeTwoDays
      : leadTime === "MoreThan3Days"
        ? labels.leadTimeThreePlusDays
        : leadTime;

  return labels.leadTimeFromWarehouse
    .replace("__LEAD_TIME__", leadTimeText)
    .replace("__WAREHOUSE__", warehouse.name);
}

function quickShipDeliveryHint(record: NormalizedTireRecord, labels: TireQuoteResultsStepLabels): string {
  if (isLocalImmediate(record)) return labels.availableNow;

  const deliveryDateMs = parseDateMs(record.inventory.nearestDeliveryDate);
  if (deliveryDateMs !== null) {
    const formattedDate = new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
    }).format(new Date(deliveryDateMs));
    return labels.estDelivery.replace("__DATE__", formattedDate);
  }

  return availabilityLeadTime(record, labels);
}

function formatArrivalText(value: string, labels: TireQuoteResultsStepLabels): string {
  const ms = parseDateMs(value);
  if (ms === null) return "";
  const formatted = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date(ms));
  return labels.arrivalPrefix.replace("__DATE__", formatted);
}

function channelLabel(
  channel: NonNullable<NormalizedTireRecord["inventory"]["inStore"]>,
  labels: TireQuoteResultsStepLabels
): string {
  if (channel.sourceType === "inStore") return labels.channelInStore;
  if (channel.sourceType === "connectedStore") return labels.channelConnectedStores;
  if (channel.sourceType === "primarySupplier") return labels.channelPrimarySupplier;
  return labels.channelOtherSuppliers;
}

function availabilityPreviewLines(record: NormalizedTireRecord, labels: TireQuoteResultsStepLabels): string[] {
  const lines: string[] = [];
  if (record.inventory.inStore && record.inventory.inStore.quantity > 0) {
    lines.push(
      labels.formatAvailPreviewAt(
        labels.channelInStore,
        record.inventory.inStore.quantity,
        record.inventory.inStore.name
      )
    );
  }
  if (record.inventory.connectedStores.length > 0) {
    const top = record.inventory.connectedStores[0];
    if (top) {
      lines.push(labels.formatAvailPreviewAt(labels.channelConnectedStores, top.quantity, top.name));
    }
  }
  if (record.inventory.primarySupplier && record.inventory.primarySupplier.quantity > 0) {
    lines.push(
      labels.formatAvailPreviewFrom(
        labels.channelPrimarySupplier,
        record.inventory.primarySupplier.quantity,
        record.inventory.primarySupplier.name
      )
    );
  }
  if (record.inventory.otherSuppliers.length > 0) {
    const total = record.inventory.otherSuppliers.reduce((sum, item) => sum + item.quantity, 0);
    lines.push(labels.formatAvailOtherTotals(labels.channelOtherSuppliers, total));
  }
  return lines.slice(0, 2);
}

function allAvailabilityLines(record: NormalizedTireRecord, labels: TireQuoteResultsStepLabels): string[] {
  const channels = [
    record.inventory.inStore,
    ...record.inventory.connectedStores,
    ...(record.inventory.primarySupplier ? [record.inventory.primarySupplier] : []),
    ...record.inventory.otherSuppliers,
  ].filter((item): item is NonNullable<typeof item> => item != null && item.quantity > 0);

  return channels.map((channel) => {
    const arrival = formatArrivalText(channel.estimatedDelivery, labels);
    const lead =
      channel.leadTime === "UpToTwoDays"
        ? labels.leadTimeTwoDays
        : channel.leadTime === "MoreThan3Days"
          ? labels.leadTimeThreePlusDays
          : channel.leadTime;
    const suffix = [arrival, lead].filter(Boolean).join(labels.availabilityDetailSeparator);
    return labels.formatAvailFullRow(channelLabel(channel, labels), channel.quantity, channel.name, suffix);
  });
}

export const TireQuoteResultsStep = ({
  labels,
  records,
  filters,
  defaultFilters,
  filterOptions,
  seasons,
  availableSources,
  sourceLoading,
  loading,
  errorMessage,
  selectedKeys,
  selectedQuantities,
  getRecordKey,
  onFiltersChange,
  onToggleTire,
  onChangeQuantity,
}: TireQuoteResultsStepProps) => {
  const locale = useLocale();
  const [expandedAvailabilityKeys, setExpandedAvailabilityKeys] = useState<Set<string>>(new Set());
  const filteredRows = applyClientFilters(records, filters);
  const selectClass =
    "h-9 rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs text-slate-800 outline-none focus:border-teal-700";

  const allBrands = filterOptions?.brands ?? [];
  const allSpeedRatings = filterOptions?.speedRatings ?? [];
  const allLoadIndexes = (filterOptions?.loadIndexes ?? []).map(String);

  const activeFilterCount = tireQuoteActiveFilterCount(filters, {
    availableSources,
    allBrands,
    allSeasons: seasons,
    allSpeedRatings,
    allLoadIndexes,
  });

  const sidebarLabels = {
    filtersPanel: labels.filtersPanel,
    filterSource: labels.filterSource,
    filterBrand: labels.filterBrand,
    filterSeason: labels.filterSeason,
    filterSpeedRating: labels.filterSpeedRating,
    filterLoadIndex: labels.filterLoadIndex,
    filterAvailabilityScope: labels.filterAvailabilityScope,
    filterArrivalWindow: labels.filterArrivalWindow,
    filterSupplierType: labels.filterSupplierType,
    filterMinQuantity: labels.filterMinQuantity,
    filterAvailability: labels.filterAvailability,
    clearFilters: labels.clearFilters,
    inStockOption: labels.inStockOption,
    primarySupplierOnly: labels.primarySupplierOnly,
    availabilityScopeInStore: labels.availabilityScopeInStore,
    availabilityScopeConnectedStore: labels.availabilityScopeConnectedStore,
    availabilityScopePrimarySupplier: labels.availabilityScopePrimarySupplier,
    availabilityScopeOtherSupplier: labels.availabilityScopeOtherSupplier,
    arrivalNow: labels.arrivalNow,
    arrivalToday: labels.arrivalToday,
    arrivalTomorrow: labels.arrivalTomorrow,
    arrivalTwoDays: labels.arrivalTwoDays,
    arrivalThreePlusDays: labels.arrivalThreePlusDays,
    sourceLocal: labels.sourceLocal,
    sourceTireHub: labels.sourceTireHub,
    sourceTireConnect: labels.sourceTireConnect,
    showAllBrands: labels.showAllBrands,
    showFewerBrands: labels.showFewerBrands,
    qtyAny: labels.qtyAny,
    qtyPlus: labels.qtyPlus,
  };

  return (
    <div className="flex h-[min(56vh,560px)] min-h-[280px] overflow-hidden rounded-lg border border-slate-200">
      <TireQuoteFilterSidebar
        labels={sidebarLabels}
        records={records}
        filters={filters}
        defaultFilters={defaultFilters}
        filterOptions={filterOptions}
        seasons={seasons}
        availableSources={availableSources}
        onFiltersChange={onFiltersChange}
      />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-medium text-slate-600">
              {labels.resultsCount.replace("__COUNT__", String(filteredRows.length))}
            </p>
            {filters.quickShip ? (
              <span className="inline-flex rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-semibold text-teal-800">
                {labels.quickShip}
              </span>
            ) : null}
            {activeFilterCount > 0 ? (
              <span className="inline-flex rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-medium text-slate-700">
                {labels.filtersActive.replace("__COUNT__", String(activeFilterCount))}
              </span>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-1 text-xs text-slate-600">
              <span>{labels.sortLabel}</span>
              <select
                value={filters.sortBy}
                onChange={(e) =>
                  onFiltersChange({
                    ...filters,
                    sortBy: e.target.value as TireQuoteResultFilters["sortBy"],
                  })
                }
                className={selectClass}
              >
                <option value="price">{labels.sortByPrice}</option>
                <option value="availability">{labels.sortByAvailability}</option>
                <option value="brand">{labels.sortByBrand}</option>
                <option value="bestAvailability">{labels.sortByBestAvailability}</option>
                <option value="fastestArrival">{labels.sortByFastestArrival}</option>
                <option value="primarySupplier">{labels.sortByPrimarySupplier}</option>
              </select>
            </label>
            <button
              type="button"
              onClick={() => onFiltersChange({ ...filters, quickShip: !filters.quickShip })}
              title={labels.quickShipHint}
              className={`inline-flex h-9 items-center gap-1 rounded-lg px-3 text-xs font-semibold shadow-xs transition-colors ${
                filters.quickShip
                  ? "bg-teal-700 text-white hover:bg-teal-800"
                  : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <Zap className="h-3.5 w-3.5" strokeWidth={1.5} />
              {labels.quickShip}
            </button>
            {loading ? <p className="text-xs text-slate-500">{labels.loading}</p> : null}
            {(["local", "tireHub", "tireConnect"] as const).map((source) =>
              sourceLoading[source] ? (
                <span key={source} className={sourceBadgeClass(source)}>
                  {labels.searchingSource.replace("__SOURCE__", sourceLabel(source, labels))}
                </span>
              ) : null
            )}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {loading && records.length === 0 ? (
            Array.from({ length: RESULT_SKELETON_COUNT }, (_, i) => (
              <div key={i} className="flex items-center gap-3 border-b border-slate-100 px-3 py-3">
                <div className="h-10 w-10 shrink-0 animate-pulse rounded bg-slate-100" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 w-48 animate-pulse rounded bg-slate-100" />
                  <div className="h-3 w-32 animate-pulse rounded bg-slate-100" />
                </div>
                <div className="h-5 w-16 animate-pulse rounded bg-slate-100" />
              </div>
            ))
          ) : errorMessage ? (
            <p className="px-3 py-4 text-xs text-red-700">{errorMessage}</p>
          ) : filteredRows.length === 0 ? (
            <p className="px-3 py-4 text-xs text-slate-500">{labels.emptyState}</p>
          ) : (
            filteredRows.map((record) => {
              const key = getRecordKey(record);
              const selected = selectedKeys.has(key);
              const quantity = selectedQuantities[key] ?? 4;
              const unitPrice = record.price;
              const displaySeason = record.season;
              const sizeDisplay = record.size;
              const expanded = expandedAvailabilityKeys.has(key);
              const previewLines = availabilityPreviewLines(record, labels);
              const detailLines = allAvailabilityLines(record, labels);

              return (
                <div
                  key={key}
                  className={`flex items-center gap-3 border-b border-slate-100 px-3 py-2.5 last:border-b-0 transition-colors ${
                    selected ? "bg-teal-50/50" : "hover:bg-slate-50"
                  }`}
                >
                  {record.image.length > 0 ? (
                    <img
                      src={record.image}
                      alt=""
                      className="h-10 w-10 shrink-0 rounded object-contain"
                    />
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-slate-100 text-[10px] font-medium text-slate-400">
                      {labels.noImagePlaceholder}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">{record.title}</p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-xs text-slate-500">{sizeDisplay}</span>
                      {displaySeason ? (
                        <span className={seasonBadgeClass(displaySeason)}>{displaySeason}</span>
                      ) : null}
                      {record.speedRating ? (
                        <span className="text-[10px] text-slate-400">
                          {labels.speedRatingPrefix}
                          {record.speedRating}
                        </span>
                      ) : null}
                      <span className={sourceBadgeClass(record.source)}>
                        {sourceLabel(record.source, labels)}
                      </span>
                    </div>
                    <div className="mt-1 space-y-0.5">
                      <p className="flex items-center gap-1 text-xs text-slate-600">
                        <span className={availabilityDotClass(record.inventory.totalQuantity)} />
                        <span className="font-mono">{availabilityLabel(record, labels)}</span>
                      </p>
                      {(filters.quickShip ? quickShipDeliveryHint(record, labels) : availabilityLeadTime(record, labels)) ? (
                        <p
                          className={`text-[10px] ${
                            filters.quickShip && isLocalImmediate(record) ? "text-green-700" : "text-slate-500"
                          }`}
                        >
                          {filters.quickShip
                            ? quickShipDeliveryHint(record, labels)
                            : availabilityLeadTime(record, labels)}
                        </p>
                      ) : null}
                      {previewLines.map((line) => (
                        <p key={line} className="text-[10px] text-slate-600">
                          {line}
                        </p>
                      ))}
                      {detailLines.length > previewLines.length ? (
                        <>
                          {expanded
                            ? detailLines.slice(previewLines.length).map((line) => (
                                <p key={line} className="text-[10px] text-slate-500">
                                  {line}
                                </p>
                              ))
                            : null}
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedAvailabilityKeys((prev) => {
                                const next = new Set(prev);
                                if (next.has(key)) {
                                  next.delete(key);
                                } else {
                                  next.add(key);
                                }
                                return next;
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-md px-1 py-0.5 text-[10px] font-medium text-slate-600 hover:bg-slate-100"
                          >
                            {expanded ? (
                              <>
                                <ChevronUp className="h-3 w-3" strokeWidth={1.5} />
                                {labels.collapseAvailability}
                              </>
                            ) : (
                              <>
                                <ChevronDown className="h-3 w-3" strokeWidth={1.5} />
                                {labels.expandAvailability}
                              </>
                            )}
                          </button>
                        </>
                      ) : null}
                    </div>
                  </div>

                  <p className="shrink-0 font-mono text-sm font-medium text-slate-900">
                    {formatCurrency(unitPrice, locale)}
                  </p>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onChangeQuantity(key, quantity - 1)}
                      disabled={quantity <= 1}
                      title={labels.qtyDecreaseLabel}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-xs transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:opacity-40"
                      aria-label={labels.qtyDecreaseLabel}
                    >
                      <Minus className="h-3 w-3" strokeWidth={1.5} />
                    </button>
                    <span className="w-6 text-center font-mono text-xs text-slate-800">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => onChangeQuantity(key, quantity + 1)}
                      disabled={quantity >= 8}
                      title={labels.qtyIncreaseLabel}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-xs transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:opacity-40"
                      aria-label={labels.qtyIncreaseLabel}
                    >
                      <Plus className="h-3 w-3" strokeWidth={1.5} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleTire(record)}
                    className={`inline-flex h-9 shrink-0 items-center gap-1 rounded-lg px-3 text-xs font-semibold shadow-xs transition-colors ${
                      selected
                        ? "bg-teal-700 text-white hover:bg-teal-800"
                        : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    {selected ? (
                      <>
                        <Check className="h-3 w-3" strokeWidth={1.5} />
                        {labels.removeLabel}
                      </>
                    ) : (
                      labels.addLabel
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
