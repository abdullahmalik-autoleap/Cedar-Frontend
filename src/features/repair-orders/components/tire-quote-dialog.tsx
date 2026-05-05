"use client";

import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";

import type {
  CatalogServiceLineItem,
  CatalogServiceRow,
  CustomerVehicleDetail,
  NormalizedTireRecord,
  TireCatalogSource,
  TireLookupSizeOption,
} from "../lib/mock-types";

import { useTireLookup } from "../hooks/use-tire-lookup";
import { useTireQuoteState } from "../hooks/use-tire-quote-state";

import { TireQuoteAddOnsStep } from "./tire-quote-addons-step";
import { TIRE_QUOTE_DEFAULT_FILTERS } from "../lib/tire-quote-result-filters";

import {
  TireQuoteResultsStep,
  type TireQuoteResultFilters,
  type TireQuoteResultsStepLabels,
} from "./tire-quote-results-step";
import { TireQuoteSizeStep } from "./tire-quote-size-step";
import { TireQuoteSummaryFooter } from "./tire-quote-summary-footer";

interface TireQuoteDialogLabels {
  title: string;
  close: string;
  stepSize: string;
  stepResults: string;
  stepAddOns: string;
  noVehicleContext: string;
  searchError: string;
  sizeStep: {
    vehicleContext: string;
    autoDetectedTitle: string;
    autoDetectedHint: string;
    noSizes: string;
    customSizeTitle: string;
    tireWidthLabel: string;
    tireProfileLabel: string;
    tireSizeLabel: string;
    searchCta: string;
  };
  resultsStep: TireQuoteResultsStepLabels;
  addOnsStep: {
    title: string;
    hint: string;
    noAddOns: string;
    includeService: string;
  };
  summary: {
    selectedQty: string;
    tireTotal: string;
    addOnTotal: string;
    grandTotal: string;
    addToEstimate: string;
  };
}

export interface TireQuoteSubmission {
  selectedSize: TireLookupSizeOption | null;
  tires: Array<{ record: NormalizedTireRecord; quantity: number }>;
  addOns: Array<{ service: CatalogServiceRow; items: CatalogServiceLineItem[] }>;
}

interface TireQuoteDialogProps {
  open: boolean;
  companyId: string | null;
  shopId: string | null;
  concernId: string | null;
  vehicle: CustomerVehicleDetail | null;
  enabledSources: TireCatalogSource[];
  labels: TireQuoteDialogLabels;
  onClose: () => void;
  onSubmit: (payload: TireQuoteSubmission) => void;
}

export const TireQuoteDialog = ({
  open,
  companyId,
  shopId,
  concernId,
  vehicle,
  enabledSources,
  labels,
  onClose,
  onSubmit,
}: TireQuoteDialogProps) => {
  const { state, totals, dispatch, getRecordKey, getCatalogItemKey } = useTireQuoteState();
  const [page] = useState(1);
  const [filters, setFilters] = useState<TireQuoteResultFilters>(TIRE_QUOTE_DEFAULT_FILTERS);

  const {
    vehicleParams,
    sizesQuery,
    searchQuery,
    tireHubQuery,
    tireConnectQuery,
    addOnServicesQuery,
    normalizedRecords,
    availableSources,
    mergedFilterOptions,
    sourceLoading,
    isSearching,
  } = useTireLookup({
    open,
    companyId,
    shopId,
    vehicle,
    selectedSize: state.selectedSize,
    enabledSources,
    page,
  });

  useEffect(() => {
    if (!open) {
      dispatch({ type: "reset" });
      setFilters(TIRE_QUOTE_DEFAULT_FILTERS);
    }
  }, [dispatch, open]);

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

  useEffect(() => {
    if (!addOnServicesQuery.data) return;
    dispatch({ type: "setSelectedAddOns", services: addOnServicesQuery.data });
  }, [addOnServicesQuery.data, dispatch]);

  const sizeOptions = sizesQuery.data?.sizes ?? [];
  const tireRecords = normalizedRecords;
  const seasons = mergedFilterOptions.seasons;
  const filterOptions = {
    brands: mergedFilterOptions.brands,
    speedRatings: mergedFilterOptions.speedRatings,
    loadIndexes: mergedFilterOptions.loadIndexes,
  };
  const searchError = searchQuery.error ?? tireHubQuery.error ?? tireConnectQuery.error;

  const selectedKeys = useMemo(
    () => new Set(state.selectedTires.map((selected) => getRecordKey(selected.record))),
    [getRecordKey, state.selectedTires]
  );
  const selectedQuantities = useMemo(
    () =>
      state.selectedTires.reduce<Record<string, number>>((acc, selected) => {
        acc[getRecordKey(selected.record)] = selected.quantity;
        return acc;
      }, {}),
    [getRecordKey, state.selectedTires]
  );

  const vehicleDisplayName = useMemo(() => {
    if (!vehicle) return labels.noVehicleContext;
    const year = vehicle.year ? String(vehicle.year) : "";
    const make = vehicle.make ?? "";
    const model = vehicle.model ?? "";
    const engine = vehicle.engine ?? "";
    return [year, make, model, engine].filter(Boolean).join(" ").trim() || labels.noVehicleContext;
  }, [labels.noVehicleContext, vehicle]);

  const canSearch = state.selectedSize != null || state.customSize.tireSize.length > 0;
  const canSubmit = concernId != null && state.selectedTires.length > 0;

  const handleSelectSizePill = (size: TireLookupSizeOption) => {
    dispatch({ type: "setSelectedSize", size });
    dispatch({ type: "setStep", step: "results" });
  };

  const handleSearch = () => {
    if (state.customSize.tireWidth && state.customSize.tireProfile && state.customSize.tireSize) {
      const customSize: TireLookupSizeOption = {
        label: `P${state.customSize.tireWidth}/${state.customSize.tireProfile}R${state.customSize.tireSize}`,
        tireWidth: state.customSize.tireWidth,
        tireProfile: state.customSize.tireProfile,
        tireSize: state.customSize.tireSize,
        value: `${state.customSize.tireWidth}${state.customSize.tireProfile}${state.customSize.tireSize}`,
      };
      dispatch({ type: "setSelectedSize", size: customSize });
    }
    dispatch({ type: "setStep", step: "results" });
  };

  const handleSubmit = () => {
    const addOns = state.selectedAddOns
      .filter((entry) => entry.enabled)
      .map((entry) => ({
        service: entry.service,
        items: entry.items.filter((item) => entry.selectedItemKeys.includes(getCatalogItemKey(item))),
      }));
    onSubmit({
      selectedSize: state.selectedSize,
      tires: state.selectedTires.map((selected) => ({
        record: selected.record,
        quantity: selected.quantity,
      })),
      addOns,
    });
    onClose();
  };

  const stepButtonClass = (isActive: boolean, isDisabled: boolean) =>
    `inline-flex h-9 items-center rounded-full px-3 text-xs font-semibold shadow-xs transition-colors ${
      isActive
        ? "bg-teal-700 text-white hover:bg-teal-800"
        : isDisabled
          ? "border border-slate-200 bg-white text-slate-400 cursor-not-allowed"
          : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
    }`;

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-label={labels.title}
    >
      <button type="button" className="absolute inset-0 cursor-default" aria-label={labels.close} onClick={onClose} />
      <div className="relative z-10 flex h-[90vh] w-full max-w-5xl flex-col rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <h3 className="text-sm font-semibold text-slate-900">{labels.title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-xs transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700"
            aria-label={labels.close}
            title={labels.close}
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="border-b border-slate-200 px-5 py-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className={stepButtonClass(state.step === "size", false)}
              onClick={() => dispatch({ type: "setStep", step: "size" })}
            >
              {labels.stepSize}
            </button>
            <button
              type="button"
              className={stepButtonClass(state.step === "results", !canSearch)}
              onClick={() => dispatch({ type: "setStep", step: "results" })}
              disabled={!canSearch}
            >
              {labels.stepResults}
            </button>
            <button
              type="button"
              className={stepButtonClass(state.step === "addons", state.selectedTires.length === 0)}
              onClick={() => dispatch({ type: "setStep", step: "addons" })}
              disabled={state.selectedTires.length === 0}
            >
              {labels.stepAddOns}
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {!vehicleParams ? (
            <p className="text-sm text-slate-600">{labels.noVehicleContext}</p>
          ) : null}

          {state.step === "size" ? (
            <TireQuoteSizeStep
              labels={labels.sizeStep}
              vehicleDisplayName={vehicleDisplayName}
              sizes={sizeOptions}
              selectedSize={state.selectedSize}
              customSize={state.customSize}
              loading={sizesQuery.isFetching}
              errorMessage={sizesQuery.error ? labels.searchError : null}
              onSelectSize={handleSelectSizePill}
              onCustomSizeChange={(size) => dispatch({ type: "setCustomSize", size })}
              onSearch={handleSearch}
            />
          ) : null}

          {state.step === "results" ? (
            <TireQuoteResultsStep
              labels={labels.resultsStep}
              records={tireRecords}
              filters={filters}
              defaultFilters={TIRE_QUOTE_DEFAULT_FILTERS}
              filterOptions={filterOptions}
              seasons={seasons}
              availableSources={availableSources}
              sourceLoading={sourceLoading}
              loading={isSearching}
              errorMessage={searchError ? labels.searchError : null}
              selectedKeys={selectedKeys}
              selectedQuantities={selectedQuantities}
              getRecordKey={getRecordKey}
              onFiltersChange={setFilters}
              onToggleTire={(record) => dispatch({ type: "toggleTire", record, defaultQuantity: 4 })}
              onChangeQuantity={(recordKey, quantity) =>
                dispatch({ type: "setTireQuantity", key: recordKey, quantity })
              }
            />
          ) : null}

          {state.step === "addons" ? (
            <TireQuoteAddOnsStep
              labels={labels.addOnsStep}
              addOns={state.selectedAddOns}
              getItemKey={getCatalogItemKey}
              onToggleService={(serviceId) => dispatch({ type: "toggleAddOnService", serviceId })}
              onToggleItem={(serviceId, itemId) =>
                dispatch({ type: "toggleAddOnItem", serviceId, itemId })
              }
            />
          ) : null}

          {searchError && state.step === "results" ? (
            <p className="mt-3 text-xs text-red-700">{labels.searchError}</p>
          ) : null}
        </div>

        <TireQuoteSummaryFooter
          labels={labels.summary}
          selectedTireCount={totals.selectedTireCount}
          tireTotal={totals.tireTotal}
          addOnTotal={totals.addOnTotal}
          grandTotal={totals.grandTotal}
          disabled={!canSubmit}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
};
