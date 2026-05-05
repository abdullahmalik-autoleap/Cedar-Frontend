"use client"; // Client: interactive guided tire storage form with autosave

import { Check, ClipboardCheck, LoaderCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";

import { AppButton } from "@/shared/components/ui/app-button";
import { AppHeader } from "@/shared/components/ui/app-header";
import { AppProgressBar } from "@/shared/components/ui/app-progress-bar";
import { AppSelectionChip } from "@/shared/components/ui/app-selection-chip";
import { useDebouncedAutosave } from "@/shared/hooks/use-debounced-autosave";
import type { AutosaveStatus } from "@/shared/hooks/use-debounced-autosave";
import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import { useTireBrands } from "../hooks/use-tire-brands";
import { useTireStorageItem } from "../hooks/use-tire-storage-item";
import { useTireStorageMutations } from "../hooks/use-tire-storage-mutations";
import type { TireStorageItem, TireStorageItemTire } from "../types";
import { TIRE_POSITIONS } from "../types";

import { TireDetailCard } from "./tire-detail-card";
import { TireSizePicker } from "./tire-size-picker";
import { TireStorageLocationPicker } from "./tire-storage-location-picker";

// ── Types ────────────────────────────────────────────

interface TireStorageStoreFormProps {
  itemId: string;
  estimateId: string;
  serviceId?: string;
  inspectionId?: string;
  vehicleId?: string;
}

type FormStep =
  | "size"
  | "brand"
  | "model"
  | "seasonality"
  | "rimType"
  | "location"
  | "done";

const STEP_ORDER: FormStep[] = [
  "size", "brand", "model", "seasonality", "rimType", "location", "done",
];
const TOTAL_STEPS = 6;

const TIRE_LABEL_MAP: Record<string, string> = {
  FL: "Front left (FL)",
  FR: "Front right (FR)",
  RL: "Rear left (RL)",
  RR: "Rear right (RR)",
};

const DEFAULT_TIRE = (label: string, position: string): TireStorageItemTire => ({
  tireLabel: TIRE_LABEL_MAP[label] ?? label,
  tirePosition: position,
  brand: { brandId: "", name: "" },
  model: "",
  size: "",
  seasonality: "",
  rimType: "",
  treadDepth: "",
  recommendReplacement: false,
  storageLocation: null,
  storageBin: null,
});

// ── Autosave snapshot ────────────────────────────────

interface AutosaveSnapshot {
  tires: TireStorageItemTire[];
  size: string;
  locationId: string;
  locationName: string;
  binId: string;
  binName: string;
}

function buildFinalTires(
  tires: TireStorageItemTire[],
  size: string,
  locationId: string,
  locationName: string,
  binId: string,
  binName: string,
): TireStorageItemTire[] {
  return tires.map((tire) => ({
    ...tire,
    size: size || tire.size,
    storageLocation: locationId
      ? { locationId, name: locationName, stocked: true }
      : tire.storageLocation,
    storageBin: binId
      ? { locationId, binId, name: binName, stocked: true }
      : tire.storageBin,
  }));
}

// ── Component ────────────────────────────────────────

export const TireStorageStoreForm = ({
  itemId,
  estimateId,
  serviceId,
  inspectionId,
  vehicleId,
}: TireStorageStoreFormProps) => {
  const t = useTranslations("techTireStorage");
  const router = useRouter();

  const { data: item, isLoading } = useTireStorageItem(itemId);
  const { saveItem, updateStatus } = useTireStorageMutations(itemId);

  const isAlreadyStored = item?.isInStorage ?? false;

  const [allSame, setAllSame] = useState(true);
  const [activeTireIndex, setActiveTireIndex] = useState(0);
  const [tires, setTires] = useState<TireStorageItemTire[]>([]);
  const [currentStep, setCurrentStep] = useState<FormStep>("size");

  const [width, setWidth] = useState("");
  const [aspectRatio, setAspectRatio] = useState("");
  const [rimDiameter, setRimDiameter] = useState("");
  const [locationId, setLocationId] = useState("");
  const [locationName, setLocationName] = useState("");
  const [binId, setBinId] = useState("");
  const [binName, setBinName] = useState("");

  const { data: brands, isLoading: isBrandsLoading } = useTireBrands(width, aspectRatio, rimDiameter);

  const hasHydrated = useRef(false);

  useEffect(() => {
    if (!item || hasHydrated.current) return;
    hasHydrated.current = true;

    const count = item.count || 4;
    let initialTires: TireStorageItemTire[];

    if (item.tiresInfo && item.tiresInfo.length > 0) {
      initialTires = item.tiresInfo;
    } else {
      initialTires = TIRE_POSITIONS.slice(0, count).map((p) =>
        DEFAULT_TIRE(p.value, p.value)
      );
    }

    setTires(initialTires);

    const firstTire = initialTires[0];
    if (firstTire) {
      const sizeParts = firstTire.size?.split("/") ?? [];
      if (sizeParts.length >= 2) {
        setWidth(sizeParts[0] ?? "");
        setAspectRatio(sizeParts[1] ?? "");
        setRimDiameter(sizeParts[2] ?? "");
      }
      if (firstTire.brand?.name) setCurrentStep("brand");
      if (firstTire.model) setCurrentStep("model");
      if (firstTire.seasonality) setCurrentStep("seasonality");
      if (firstTire.rimType) setCurrentStep("rimType");
      if (firstTire.storageLocation?.locationId) {
        setLocationId(firstTire.storageLocation.locationId);
        setLocationName(firstTire.storageLocation.name);
        setCurrentStep("location");
      }
      if (firstTire.storageBin?.binId) {
        setBinId(firstTire.storageBin.binId);
        setBinName(firstTire.storageBin.name ?? "");
        setCurrentStep("done");
      }
    }
  }, [item]);

  // ── Autosave ────────────────────────────────────────

  const sizeString = useMemo(
    () => (width && aspectRatio && rimDiameter ? `${width}/${aspectRatio}/${rimDiameter}` : ""),
    [width, aspectRatio, rimDiameter],
  );

  const autosaveSnapshot = useMemo<AutosaveSnapshot>(
    () => ({ tires, size: sizeString, locationId, locationName, binId, binName }),
    [tires, sizeString, locationId, locationName, binId, binName],
  );

  const itemRef = useRef<TireStorageItem | undefined>(undefined);
  itemRef.current = item;

  const autosaveFn = useCallback(
    async (snapshot: AutosaveSnapshot) => {
      const current = itemRef.current;
      if (!current) return;
      if (snapshot.tires.length === 0) return;
      const finalTires = buildFinalTires(
        snapshot.tires, snapshot.size,
        snapshot.locationId, snapshot.locationName,
        snapshot.binId, snapshot.binName,
      );
      await saveItem.mutateAsync({
        _id: current._id,
        type: "tireStorage",
        title: current.title,
        titleFR: current.titleFR,
        count: current.count,
        model: finalTires[0]?.model ?? current.model,
        seasonality: finalTires[0]?.seasonality ?? current.seasonality,
        customer: current.customer,
        vehicle: current.vehicle,
        storageRO: current.storageRO,
        orderInspectionId: current.orderInspectionId,
        tiresInfo: finalTires,
      });
    },
    [saveItem],
  );

  const { autosaveStatus, flush } = useDebouncedAutosave({
    value: autosaveSnapshot,
    save: autosaveFn,
    isPaused: !hasHydrated.current || tires.length === 0,
  });

  // ── Handlers ────────────────────────────────────────

  const updateTireAtIndex = useCallback(
    (index: number, updated: TireStorageItemTire) => {
      setTires((prev) => {
        const next = [...prev];
        next[index] = updated;
        if (allSame) {
          return next.map((t, i) =>
            i === index
              ? updated
              : {
                  ...updated,
                  tireLabel: t.tireLabel,
                  tirePosition: t.tirePosition,
                  _id: t._id,
                }
          );
        }
        return next;
      });
    },
    [allSame]
  );

  const handleAllSameToggle = () => {
    const newValue = !allSame;
    setAllSame(newValue);
    if (newValue && tires.length > 0) {
      const source = tires[0]!;
      setTires((prev) =>
        prev.map((t) => ({
          ...source,
          tireLabel: t.tireLabel,
          tirePosition: t.tirePosition,
          _id: t._id,
        }))
      );
    }
  };

  const handleSizeComplete = useCallback(() => {
    setCurrentStep("brand");
  }, []);

  const backUrl = serviceId
    ? `/tech/jobs/${estimateId}/service/${serviceId}`
    : `/tech/jobs/${estimateId}`;

  const handleMarkStored = async () => {
    await flush();
    if (item && !isAlreadyStored) {
      await updateStatus.mutateAsync({
        tireStorageId: item._id,
        orderId: estimateId,
        storageStatus: "store",
        inspectionId: item.orderInspectionId,
      });
    }
    router.push(backUrl);
  };

  const handleBack = async () => {
    await flush();
    router.push(backUrl);
  };

  const completedSteps = STEP_ORDER.indexOf(currentStep);
  const isPending = updateStatus.isPending;

  const isFormComplete = useMemo(() => {
    if (!width || !aspectRatio || !rimDiameter) return false;
    if (!locationId) return false;
    const tiresToCheck = allSame ? [tires[0]] : tires;
    return tiresToCheck.every((tire) =>
      tire &&
      tire.brand?.name &&
      tire.model &&
      tire.seasonality &&
      tire.rimType
    );
  }, [width, aspectRatio, rimDiameter, locationId, allSame, tires]);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-teal-700" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className={cn("p-4 text-center", textStyle.bodyMedium, "text-slate-500")}>
        Item not found.
      </div>
    );
  }

  const activeTire = tires[allSame ? 0 : activeTireIndex];

  const inspectionReturnTo = `/tech/jobs/${estimateId}/tire-storage/store?itemId=${itemId}${serviceId ? `&serviceId=${serviceId}` : ""}${inspectionId ? `&inspectionId=${inspectionId}` : ""}${vehicleId ? `&vehicleId=${vehicleId}` : ""}`;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Header */}
      <div className="sticky top-0 z-10">
        <AppHeader
          title={isAlreadyStored ? t("editTires") : t("storeTires")}
          onBack={handleBack}
          rightIcon={<TireAutosaveStatus status={autosaveStatus} />}
          tabs={
            <p className={cn(textStyle.caption, "truncate px-4 pb-2 text-slate-500")}>
              {item.title} — {item.customer?.displayName ?? item.customer?.fullName}
            </p>
          }
          progressBar={
            <AppProgressBar totalSteps={TOTAL_STEPS} completedSteps={completedSteps} />
          }
        />
      </div>

      {/* Body */}
      <div className="flex-1 space-y-4 p-4">
        {/* All tires same toggle */}
        {tires.length > 1 && (
          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-4">
            <span className={cn(textStyle.label, "text-slate-900")}>
              {t("allTiresSame")}
            </span>
            <button
              type="button"
              onClick={handleAllSameToggle}
              className={cn(
                "relative h-6 w-11 rounded-full transition-colors",
                allSame ? "bg-teal-700" : "bg-slate-300",
              )}
              role="switch"
              aria-checked={allSame}
            >
              <span
                className={cn(
                  "absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform",
                  allSame ? "translate-x-5" : "translate-x-0",
                )}
              />
            </button>
          </div>
        )}

        {/* Tire tabs when not all same */}
        {!allSame && tires.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {tires.map((tire, idx) => (
              <AppSelectionChip
                key={tire.tireLabel}
                label={tire.tireLabel}
                selected={idx === activeTireIndex}
                onTap={() => setActiveTireIndex(idx)}
              />
            ))}
          </div>
        )}

        {/* Step 1: Size */}
        <div className="space-y-1">
          <h3 className={cn(textStyle.captionMedium, "px-1 uppercase tracking-wider text-slate-500")}>
            {t("tireDetails")}
          </h3>
          <TireSizePicker
            width={width}
            aspectRatio={aspectRatio}
            rimDiameter={rimDiameter}

            onWidthChange={setWidth}
            onAspectRatioChange={setAspectRatio}
            onRimDiameterChange={setRimDiameter}
            onRecommendedSelect={(w, a, r) => {
              setWidth(w);
              setAspectRatio(a);
              setRimDiameter(r);
              handleSizeComplete();
            }}
            autoOpenStep={currentStep === "size" ? "width" : null}
          />
        </div>

        {/* Tire inspection — shown after size entry when inspection exists */}
        {inspectionId && (currentStep !== "size" || (width && aspectRatio && rimDiameter)) && (
          <Link
            href={`/tech/jobs/${estimateId}/inspection?inspectionId=${inspectionId}&vehicleId=${vehicleId ?? ""}&returnTo=${encodeURIComponent(inspectionReturnTo)}`}
            onClick={() => { void flush(); }}
            className={cn(
              "flex items-center gap-2 rounded-lg border border-teal-700 bg-white px-4 py-2.5 transition-colors hover:bg-teal-700 hover:text-white",
              textStyle.label,
              "text-teal-700",
            )}
          >
            <ClipboardCheck className="h-4 w-4" />
            {t("inspect")}
          </Link>
        )}

        {/* Steps 2-6: Brand, Model, Seasonality, Rim Type, Tread Depth */}
        {(currentStep !== "size" || (width && aspectRatio && rimDiameter)) && activeTire && (
          <TireDetailCard
            tire={activeTire}
            index={allSame ? 0 : activeTireIndex}
            isEditable
            hideHeader={allSame}
            onUpdate={(updated) =>
              updateTireAtIndex(allSame ? 0 : activeTireIndex, updated)
            }
            brands={brands}
            isBrandsLoading={isBrandsLoading}
          />
        )}

        {/* Step 7: Location & Bin */}
        {(currentStep === "location" || currentStep === "done" || activeTire?.brand?.name) && (
          <div className="space-y-1">
            <h3 className={cn(textStyle.captionMedium, "px-1 uppercase tracking-wider text-slate-500")}>
              {t("storageLocation")}
            </h3>
            <TireStorageLocationPicker
              selectedLocationId={locationId}
              selectedLocationName={locationName}
              selectedBinId={binId}
              selectedBinName={binName}
              onLocationSelect={(loc) => {
                setLocationId(loc.locationId);
                setLocationName(loc.name);
                setBinId("");
                setBinName("");
              }}
              onBinSelect={(bin) => {
                setBinId(bin.binId);
                setBinName(bin.name);
                setCurrentStep("done");
              }}
              autoOpenLocation={currentStep === "location"}
            />
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="sticky bottom-0 border-t border-slate-200 bg-white p-4">
        <AppButton
          text={isPending ? t("saving") : isAlreadyStored ? t("saveChanges") : t("markAsStored")}
          onPress={isPending || !isFormComplete ? undefined : handleMarkStored}
          buttonStyle={isPending || !isFormComplete ? "disabled" : "primary"}
          leftIcon={isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : undefined}
          expand
        />
      </div>
    </div>
  );
};

// ── Autosave Status Indicator ────────────────────────

function TireAutosaveStatus({ status }: { status: AutosaveStatus }) {
  const t = useTranslations("techTireStorage");

  if (status === "idle") return null;

  if (status === "saving") {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
        <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
        {t("autosaving")}
      </span>
    );
  }

  if (status === "saved") {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-green-700">
        <Check className="h-3.5 w-3.5" />
        {t("autosaved")}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 text-xs text-red-700">
      <span className="h-1.5 w-1.5 rounded-full bg-red-700" />
      {t("autosaveError")}
    </span>
  );
}
