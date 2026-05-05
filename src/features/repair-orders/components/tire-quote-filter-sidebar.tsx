"use client";

import { useMemo, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

import type { NormalizedTireRecord, TireCatalogSource, TireLookupFilterOptions } from "../lib/mock-types";

import {
  type TireQuoteArrivalWindow,
  type TireQuoteAvailabilityScope,
  type TireQuoteResultFilters,
  areTireQuoteFiltersEqual,
  isFacetValueChecked,
  matchesArrivalWindow,
  matchesAvailabilityScope,
  matchesTireRecordFiltersOmit,
  toggleFacetValue,
} from "../lib/tire-quote-result-filters";

const BRAND_PREVIEW_COUNT = 8;

const AVAILABILITY_SCOPES: TireQuoteAvailabilityScope[] = [
  "inStore",
  "connectedStore",
  "primarySupplier",
  "otherSupplier",
];

const ARRIVAL_WINDOWS: TireQuoteArrivalWindow[] = [
  "now",
  "today",
  "tomorrow",
  "twoDays",
  "threePlusDays",
];

export interface TireQuoteFilterSidebarLabels {
  filtersPanel: string;
  filterSource: string;
  filterBrand: string;
  filterSeason: string;
  filterSpeedRating: string;
  filterLoadIndex: string;
  filterAvailabilityScope: string;
  filterArrivalWindow: string;
  filterSupplierType: string;
  filterMinQuantity: string;
  filterAvailability: string;
  clearFilters: string;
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
  showAllBrands: string;
  showFewerBrands: string;
  qtyAny: string;
  qtyPlus: string;
}

interface TireQuoteFilterSidebarProps {
  labels: TireQuoteFilterSidebarLabels;
  records: NormalizedTireRecord[];
  filters: TireQuoteResultFilters;
  defaultFilters: TireQuoteResultFilters;
  filterOptions: TireLookupFilterOptions | null;
  seasons: string[];
  availableSources: TireCatalogSource[];
  onFiltersChange: (next: TireQuoteResultFilters) => void;
}

function sourceLabel(source: TireCatalogSource, labels: TireQuoteFilterSidebarLabels): string {
  if (source === "local") return labels.sourceLocal;
  if (source === "tireHub") return labels.sourceTireHub;
  return labels.sourceTireConnect;
}

function scopeLabel(scope: TireQuoteAvailabilityScope, labels: TireQuoteFilterSidebarLabels): string {
  if (scope === "inStore") return labels.availabilityScopeInStore;
  if (scope === "connectedStore") return labels.availabilityScopeConnectedStore;
  if (scope === "primarySupplier") return labels.availabilityScopePrimarySupplier;
  return labels.availabilityScopeOtherSupplier;
}

function arrivalLabel(window: TireQuoteArrivalWindow, labels: TireQuoteFilterSidebarLabels): string {
  if (window === "now") return labels.arrivalNow;
  if (window === "today") return labels.arrivalToday;
  if (window === "tomorrow") return labels.arrivalTomorrow;
  if (window === "twoDays") return labels.arrivalTwoDays;
  return labels.arrivalThreePlusDays;
}

function FilterSection({
  title,
  defaultOpen,
  children,
}: {
  title: string;
  defaultOpen: boolean;
  children: ReactNode;
}) {
  return (
    <details
      open={defaultOpen}
      className="group border-b border-slate-100 pb-2 last:border-b-0 [&_summary::-webkit-details-marker]:hidden"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
        {title}
        <ChevronDown
          className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform group-open:rotate-180"
          strokeWidth={1.5}
        />
      </summary>
      <div className="space-y-2 pt-1">{children}</div>
    </details>
  );
}

function FacetCheckboxRow({
  id,
  label,
  count,
  checked,
  onToggle,
}: {
  id: string;
  label: string;
  count: number;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-2">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-200 accent-teal-700"
      />
      <span className="min-w-0 flex-1 text-xs font-medium text-slate-700">
        {label}{" "}
        <span className="font-normal text-slate-400">({count})</span>
      </span>
    </label>
  );
}

export const TireQuoteFilterSidebar = ({
  labels,
  records,
  filters,
  defaultFilters,
  filterOptions,
  seasons,
  availableSources,
  onFiltersChange,
}: TireQuoteFilterSidebarProps) => {
  const [brandsExpanded, setBrandsExpanded] = useState(false);

  const allBrands = filterOptions?.brands ?? [];
  const allSpeedRatings = filterOptions?.speedRatings ?? [];
  const allLoadIndexes = (filterOptions?.loadIndexes ?? []).map(String);

  const brandList = useMemo(() => {
    return [...allBrands].sort((a, b) => a.localeCompare(b));
  }, [allBrands]);

  const visibleBrands = brandsExpanded ? brandList : brandList.slice(0, BRAND_PREVIEW_COUNT);

  const countForSource = (source: TireCatalogSource) =>
    records.filter((row) => row.source === source && matchesTireRecordFiltersOmit(row, filters, "sources")).length;

  const countForBrand = (brand: string) =>
    records.filter((row) => row.brand === brand && matchesTireRecordFiltersOmit(row, filters, "brands")).length;

  const countForSeason = (season: string) =>
    records.filter((row) => row.season === season && matchesTireRecordFiltersOmit(row, filters, "seasons")).length;

  const countForSpeed = (rating: string) =>
    records.filter(
      (row) => row.speedRating === rating && matchesTireRecordFiltersOmit(row, filters, "speedRatings")
    ).length;

  const countForLoad = (idx: string) =>
    records.filter(
      (row) => String(row.loadIndex) === idx && matchesTireRecordFiltersOmit(row, filters, "loadIndexes")
    ).length;

  const countForScope = (scope: TireQuoteAvailabilityScope) =>
    records.filter(
      (row) => matchesAvailabilityScope(row, scope) && matchesTireRecordFiltersOmit(row, filters, "availabilityScopes")
    ).length;

  const countForArrival = (window: TireQuoteArrivalWindow) =>
    records.filter(
      (row) => matchesArrivalWindow(row, window) && matchesTireRecordFiltersOmit(row, filters, "arrivalWindows")
    ).length;

  const isDirty = !areTireQuoteFiltersEqual(filters, defaultFilters);

  return (
    <aside className="flex h-full min-h-0 w-56 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-3 py-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{labels.filtersPanel}</p>
        {isDirty ? (
          <button
            type="button"
            onClick={() => onFiltersChange({ ...defaultFilters })}
            className="text-xs font-semibold text-teal-700 hover:text-teal-800"
          >
            {labels.clearFilters}
          </button>
        ) : null}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-2">
        <FilterSection title={labels.filterSource} defaultOpen>
          {availableSources.map((source) => {
            const id = `tire-filter-source-${source}`;
            return (
              <FacetCheckboxRow
                key={source}
                id={id}
                label={sourceLabel(source, labels)}
                count={countForSource(source)}
                checked={isFacetValueChecked(filters.sources, availableSources, source)}
                onToggle={() =>
                  onFiltersChange({
                    ...filters,
                    sources: toggleFacetValue(filters.sources, availableSources, source),
                  })
                }
              />
            );
          })}
        </FilterSection>

        <FilterSection title={labels.filterBrand} defaultOpen>
          {visibleBrands.map((brand) => {
            const id = `tire-filter-brand-${brand}`;
            return (
              <FacetCheckboxRow
                key={brand}
                id={id}
                label={brand}
                count={countForBrand(brand)}
                checked={isFacetValueChecked(filters.brands, brandList, brand)}
                onToggle={() =>
                  onFiltersChange({
                    ...filters,
                    brands: toggleFacetValue(filters.brands, brandList, brand),
                  })
                }
              />
            );
          })}
          {brandList.length > BRAND_PREVIEW_COUNT ? (
            <button
              type="button"
              onClick={() => setBrandsExpanded((prev) => !prev)}
              className="text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              {brandsExpanded
                ? labels.showFewerBrands
                : labels.showAllBrands.replace("__COUNT__", String(brandList.length))}
            </button>
          ) : null}
        </FilterSection>

        {seasons.length > 0 ? (
          <FilterSection title={labels.filterSeason} defaultOpen>
            {seasons.map((season) => {
              const id = `tire-filter-season-${season}`;
              return (
                <FacetCheckboxRow
                  key={season}
                  id={id}
                  label={season}
                  count={countForSeason(season)}
                  checked={isFacetValueChecked(filters.seasons, seasons, season)}
                  onToggle={() =>
                    onFiltersChange({
                      ...filters,
                      seasons: toggleFacetValue(filters.seasons, seasons, season),
                    })
                  }
                />
              );
            })}
          </FilterSection>
        ) : null}

        <FilterSection title={labels.filterAvailabilityScope} defaultOpen>
          {AVAILABILITY_SCOPES.map((scope) => {
            const id = `tire-filter-scope-${scope}`;
            return (
              <FacetCheckboxRow
                key={scope}
                id={id}
                label={scopeLabel(scope, labels)}
                count={countForScope(scope)}
                checked={isFacetValueChecked(filters.availabilityScopes, AVAILABILITY_SCOPES, scope)}
                onToggle={() =>
                  onFiltersChange({
                    ...filters,
                    availabilityScopes: toggleFacetValue(filters.availabilityScopes, AVAILABILITY_SCOPES, scope),
                  })
                }
              />
            );
          })}
          <label htmlFor="tire-filter-in-stock" className="flex cursor-pointer items-start gap-2 pt-1">
            <input
              id="tire-filter-in-stock"
              type="checkbox"
              checked={filters.inStockOnly}
              onChange={() => onFiltersChange({ ...filters, inStockOnly: !filters.inStockOnly })}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-200 accent-teal-700"
            />
            <span className="text-xs font-medium text-slate-700">{labels.inStockOption}</span>
          </label>
        </FilterSection>

        <FilterSection title={labels.filterArrivalWindow} defaultOpen>
          {ARRIVAL_WINDOWS.map((window) => {
            const id = `tire-filter-arrival-${window}`;
            return (
              <FacetCheckboxRow
                key={window}
                id={id}
                label={arrivalLabel(window, labels)}
                count={countForArrival(window)}
                checked={isFacetValueChecked(filters.arrivalWindows, ARRIVAL_WINDOWS, window)}
                onToggle={() =>
                  onFiltersChange({
                    ...filters,
                    arrivalWindows: toggleFacetValue(filters.arrivalWindows, ARRIVAL_WINDOWS, window),
                  })
                }
              />
            );
          })}
        </FilterSection>

        <FilterSection title={labels.filterSupplierType} defaultOpen>
          <label htmlFor="tire-filter-primary-supplier" className="flex cursor-pointer items-start gap-2">
            <input
              id="tire-filter-primary-supplier"
              type="checkbox"
              checked={filters.primarySupplierOnly}
              onChange={() =>
                onFiltersChange({ ...filters, primarySupplierOnly: !filters.primarySupplierOnly })
              }
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-200 accent-teal-700"
            />
            <span className="text-xs font-medium text-slate-700">{labels.primarySupplierOnly}</span>
          </label>
        </FilterSection>

        <FilterSection title={labels.filterMinQuantity} defaultOpen>
          <div className="flex flex-col gap-1.5">
            {([0, 1, 2, 4] as const).map((qty) => (
              <label key={qty} htmlFor={`tire-filter-min-qty-${qty}`} className="flex cursor-pointer items-center gap-2">
                <input
                  id={`tire-filter-min-qty-${qty}`}
                  type="radio"
                  name="tire-min-qty"
                  checked={filters.minQuantity === qty}
                  onChange={() => onFiltersChange({ ...filters, minQuantity: qty })}
                  className="h-3.5 w-3.5 border-slate-200 accent-teal-700"
                />
                <span className="text-xs font-medium text-slate-700">
                  {qty === 0 ? labels.qtyAny : labels.qtyPlus.replace("__COUNT__", String(qty))}
                </span>
              </label>
            ))}
          </div>
        </FilterSection>

        {allSpeedRatings.length > 0 ? (
          <FilterSection title={labels.filterSpeedRating} defaultOpen={false}>
            {allSpeedRatings.map((rating) => {
              const id = `tire-filter-sr-${rating}`;
              return (
                <FacetCheckboxRow
                  key={rating}
                  id={id}
                  label={rating}
                  count={countForSpeed(rating)}
                  checked={isFacetValueChecked(filters.speedRatings, allSpeedRatings, rating)}
                  onToggle={() =>
                    onFiltersChange({
                      ...filters,
                      speedRatings: toggleFacetValue(filters.speedRatings, allSpeedRatings, rating),
                    })
                  }
                />
              );
            })}
          </FilterSection>
        ) : null}

        {allLoadIndexes.length > 0 ? (
          <FilterSection title={labels.filterLoadIndex} defaultOpen={false}>
            {allLoadIndexes.map((idx) => {
              const id = `tire-filter-li-${idx}`;
              return (
                <FacetCheckboxRow
                  key={idx}
                  id={id}
                  label={idx}
                  count={countForLoad(idx)}
                  checked={isFacetValueChecked(filters.loadIndexes, allLoadIndexes, idx)}
                  onToggle={() =>
                    onFiltersChange({
                      ...filters,
                      loadIndexes: toggleFacetValue(filters.loadIndexes, allLoadIndexes, idx),
                    })
                  }
                />
              );
            })}
          </FilterSection>
        ) : null}
      </div>
    </aside>
  );
};
