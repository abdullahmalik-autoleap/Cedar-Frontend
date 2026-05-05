"use client";

import { Button } from "@/shared/components/ui/button";

import type { TireLookupSizeOption } from "../lib/mock-types";

import type { TireQuoteCustomSize } from "../hooks/use-tire-quote-state";

interface TireQuoteSizeStepLabels {
  vehicleContext: string;
  autoDetectedTitle: string;
  autoDetectedHint: string;
  noSizes: string;
  customSizeTitle: string;
  tireWidthLabel: string;
  tireProfileLabel: string;
  tireSizeLabel: string;
  searchCta: string;
}

interface TireQuoteSizeStepProps {
  labels: TireQuoteSizeStepLabels;
  vehicleDisplayName: string;
  sizes: TireLookupSizeOption[];
  selectedSize: TireLookupSizeOption | null;
  customSize: TireQuoteCustomSize;
  loading: boolean;
  errorMessage: string | null;
  onSelectSize: (size: TireLookupSizeOption) => void;
  onCustomSizeChange: (size: TireQuoteCustomSize) => void;
  onSearch: () => void;
}

const SIZE_SKELETON_COUNT = 3;

export const TireQuoteSizeStep = ({
  labels,
  vehicleDisplayName,
  sizes,
  selectedSize,
  customSize,
  loading,
  errorMessage,
  onSelectSize,
  onCustomSizeChange,
  onSearch,
}: TireQuoteSizeStepProps) => {
  const hasCustomSize =
    customSize.tireWidth.length > 0 &&
    customSize.tireProfile.length > 0 &&
    customSize.tireSize.length > 0;

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{labels.vehicleContext}</p>
        <p className="mt-1 text-sm font-semibold text-slate-900">{vehicleDisplayName}</p>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-slate-900">{labels.autoDetectedTitle}</h3>
        <p className="mt-1 text-xs text-slate-600">{labels.autoDetectedHint}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {loading ? (
            Array.from({ length: SIZE_SKELETON_COUNT }, (_, i) => (
              <div key={i} className="h-9 w-28 animate-pulse rounded-full bg-slate-100" />
            ))
          ) : sizes.length > 0 ? (
            sizes.map((size) => {
              const isSelected = selectedSize?.value === size.value;
              return (
                <button
                  key={size.value}
                  type="button"
                  onClick={() => onSelectSize(size)}
                  className={`inline-flex h-9 items-center rounded-full border px-3 text-xs font-semibold shadow-xs transition-colors ${
                    isSelected
                      ? "border-teal-700 bg-teal-50 text-teal-800"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  {size.label}
                </button>
              );
            })
          ) : (
            <p className="text-xs text-slate-500">{labels.noSizes}</p>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h3 className="text-sm font-semibold text-slate-900">{labels.customSizeTitle}</h3>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <label className="space-y-1">
            <span className="text-xs font-medium text-slate-700">{labels.tireWidthLabel}</span>
            <input
              type="text"
              inputMode="numeric"
              placeholder="225"
              value={customSize.tireWidth}
              onChange={(event) =>
                onCustomSizeChange({
                  ...customSize,
                  tireWidth: event.target.value.replace(/\D/g, "").slice(0, 3),
                })
              }
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-teal-700"
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-medium text-slate-700">{labels.tireProfileLabel}</span>
            <input
              type="text"
              inputMode="numeric"
              placeholder="60"
              value={customSize.tireProfile}
              onChange={(event) =>
                onCustomSizeChange({
                  ...customSize,
                  tireProfile: event.target.value.replace(/\D/g, "").slice(0, 2),
                })
              }
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-teal-700"
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-medium text-slate-700">{labels.tireSizeLabel}</span>
            <input
              type="text"
              inputMode="numeric"
              placeholder="17"
              value={customSize.tireSize}
              onChange={(event) =>
                onCustomSizeChange({
                  ...customSize,
                  tireSize: event.target.value.replace(/\D/g, "").slice(0, 2),
                })
              }
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-teal-700"
            />
          </label>
        </div>
      </div>

      {errorMessage ? <p className="text-xs text-red-700">{errorMessage}</p> : null}

      <div className="flex justify-end">
        <Button
          type="button"
          variant="primary"
          size="sm"
          disabled={!hasCustomSize && selectedSize == null}
          onClick={onSearch}
          className="px-4 text-xs shadow-xs"
        >
          {labels.searchCta}
        </Button>
      </div>
    </div>
  );
};
