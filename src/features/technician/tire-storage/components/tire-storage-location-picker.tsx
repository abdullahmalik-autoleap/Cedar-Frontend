"use client"; // Client: interactive location and bin picker

import { ChevronDown, ChevronUp, MapPin } from "lucide-react";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { AppInfoChip } from "@/shared/components/ui/app-info-chip";
import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import {
  useTireStorageLocations,
  useTireStorageBins,
} from "../hooks/use-tire-storage-locations";
import type { TireStorageBinOption, TireStorageLocationOption } from "../types";

// ── Types ────────────────────────────────────────────

interface TireStorageLocationPickerProps {
  selectedLocationId: string;
  selectedLocationName: string;
  selectedBinId: string;
  selectedBinName: string;
  onLocationSelect: (loc: { locationId: string; name: string }) => void;
  onBinSelect: (bin: { binId: string; name: string; locationId: string }) => void;
  autoOpenLocation?: boolean;
}

type Step = "location" | "bin" | null;

// ── Component ────────────────────────────────────────

export const TireStorageLocationPicker = ({
  selectedLocationId,
  selectedLocationName,
  selectedBinId,
  selectedBinName,
  onLocationSelect,
  onBinSelect,
  autoOpenLocation,
}: TireStorageLocationPickerProps) => {
  const t = useTranslations("techTireStorage");
  const [openStep, setOpenStep] = useState<Step>(autoOpenLocation ? "location" : null);

  const { data: rawLocations = [] } = useTireStorageLocations("");
  const { data: bins = [] } = useTireStorageBins(
    selectedLocationId || undefined
  );

  const locations = [...rawLocations].sort((a, b) => {
    const aFull = a.usedCapacity >= a.totalCapacity;
    const bFull = b.usedCapacity >= b.totalCapacity;
    if (aFull !== bFull) return aFull ? 1 : -1;
    return a.title.localeCompare(b.title);
  });

  const handleLocationSelect = (loc: TireStorageLocationOption) => {
    onLocationSelect({ locationId: loc._id, name: loc.title });
    setOpenStep("bin");
  };

  const handleBinSelect = (bin: TireStorageBinOption) => {
    onBinSelect({ binId: bin._id, name: bin.title, locationId: bin.locationId });
    setOpenStep(null);
  };

  const toggleStep = (step: Step) => {
    setOpenStep((prev) => (prev === step ? null : step));
  };

  return (
    <div className="space-y-2">
      {/* Location */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <button
          type="button"
          onClick={() => toggleStep("location")}
          className="flex w-full items-center justify-between px-4 py-3"
        >
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-slate-500" />
            <span className={cn(textStyle.label, "text-slate-900")}>
              {t("storageLocation")}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {selectedLocationName && (
              <AppInfoChip label={selectedLocationName} type="info" />
            )}
            {openStep === "location" ? (
              <ChevronUp className="h-4 w-4 text-slate-500" />
            ) : (
              <ChevronDown className="h-4 w-4 text-slate-500" />
            )}
          </div>
        </button>
        {openStep === "location" && (
          <div className="max-h-56 overflow-y-auto border-t border-slate-200">
            {locations.map((loc) => {
              const isFull = loc.usedCapacity >= loc.totalCapacity;
              return (
                <button
                  key={loc._id}
                  type="button"
                  onClick={() => !isFull && handleLocationSelect(loc)}
                  disabled={isFull}
                  className={cn(
                    "flex w-full items-center justify-between px-4 py-3 text-left transition-colors",
                    isFull
                      ? "cursor-not-allowed opacity-40"
                      : loc._id === selectedLocationId
                        ? "bg-teal-50"
                        : "hover:bg-slate-50",
                  )}
                >
                  <span className={cn(textStyle.bodyMedium, isFull ? "text-slate-400" : "text-slate-900")}>
                    {loc.title}
                  </span>
                  <span className={cn(textStyle.captionMedium, isFull ? "text-red-700" : "text-slate-400")}>
                    {loc.usedCapacity}/{loc.totalCapacity}
                  </span>
                </button>
              );
            })}
            {locations.length === 0 && (
              <p className={cn("px-4 py-3", textStyle.caption, "text-slate-400")}>
                {t("selectLocation")}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Bin */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <button
          type="button"
          onClick={() => toggleStep("bin")}
          className="flex w-full items-center justify-between px-4 py-3"
        >
          <span className={cn(textStyle.label, "text-slate-900")}>
            {t("storageBin")}
          </span>
          <div className="flex items-center gap-2">
            {selectedBinName && (
              <AppInfoChip label={selectedBinName} type="info" />
            )}
            {openStep === "bin" ? (
              <ChevronUp className="h-4 w-4 text-slate-500" />
            ) : (
              <ChevronDown className="h-4 w-4 text-slate-500" />
            )}
          </div>
        </button>
        {openStep === "bin" && (
          <div className="max-h-56 overflow-y-auto border-t border-slate-200">
            {bins.map((bin) => (
              <button
                key={bin._id}
                type="button"
                onClick={() => handleBinSelect(bin)}
                className={cn(
                  "flex w-full items-center px-4 py-3 text-left transition-colors hover:bg-slate-50",
                  textStyle.bodyMedium,
                  "text-slate-900",
                  bin._id === selectedBinId && "bg-teal-50",
                )}
              >
                {bin.title}
              </button>
            ))}
            {!selectedLocationId && (
              <p className={cn("px-4 py-3", textStyle.caption, "text-slate-400")}>
                {t("selectLocation")}
              </p>
            )}
            {selectedLocationId && bins.length === 0 && (
              <p className={cn("px-4 py-3", textStyle.caption, "text-slate-400")}>
                {t("selectBin")}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
