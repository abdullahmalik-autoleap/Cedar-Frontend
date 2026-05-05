"use client"; // Client: portal, form state, and async searches

import type { MouseEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { FeatureKey, useTrackFeatureView } from "@/shared/lib/analytics";

import type { CreateVehicleResponse } from "@/features/vehicles/lib/vehicle-lookup-types";

import { CreateVehicleDetails } from "@/features/vehicles/components/create-vehicle-details";
import { CreateVehicleSearch } from "@/features/vehicles/components/create-vehicle-search";
import { useCreateVehicleMutation } from "@/features/vehicles/hooks/use-create-vehicle";
import { getCreateVehicleDefaultValues } from "@/features/vehicles/lib/create-vehicle-defaults";
import {
  createVehicleFormSchema,
  type CreateVehicleFormValues,
} from "@/features/vehicles/lib/create-vehicle-schema";
import { mapVehicleCreatePayload } from "@/features/vehicles/lib/map-vehicle-create-payload";
import type { VehicleCreatePrefill } from "@/features/vehicles/lib/vehicle-create-prefill";

type CreateVehiclePhase = "search" | "details";

interface CreateVehicleSlideoverProps {
  onClose: () => void;
  companyId: string | null;
  shopId: string | null;
  customerId: string;
  customerName: string;
  locationLoading: boolean;
  defaultRegistrationStateCode?: string | null;
  defaultRegistrationState?: string | null;
  onCreated?: (vehicle: CreateVehicleResponse) => void;
  prefill?: VehicleCreatePrefill;
  initialPhase?: CreateVehiclePhase;
}

export function CreateVehicleSlideover({
  onClose,
  companyId,
  shopId,
  customerId,
  customerName,
  locationLoading,
  defaultRegistrationStateCode,
  defaultRegistrationState,
  onCreated,
  prefill,
  initialPhase = "search",
}: CreateVehicleSlideoverProps) {
  const t = useTranslations("vehicles.create");
  useTrackFeatureView(FeatureKey.VEHICLES, {
    companyId,
    section: initialPhase === "search" ? "create_search" : "create_details",
    shopId,
  });
  const panelRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<CreateVehiclePhase>(initialPhase);
  const createMutation = useCreateVehicleMutation(companyId, shopId);
  const defaultValues = useMemo(() => {
    const defaults = getCreateVehicleDefaultValues();
    if (!prefill) return defaults;

    return {
      ...defaults,
      year: prefill.year ?? defaults.year,
      make: prefill.make ?? defaults.make,
      model: prefill.model ?? defaults.model,
      trim: prefill.trim ?? defaults.trim,
      engine: prefill.engine ?? defaults.engine,
      searchVin: prefill.vin ?? defaults.searchVin,
      vin: prefill.vin ?? defaults.vin,
      searchLicensePlate: prefill.licensePlateNo ?? defaults.searchLicensePlate,
      licensePlateNo: prefill.licensePlateNo ?? defaults.licensePlateNo,
    };
  }, [prefill]);

  const form = useForm<CreateVehicleFormValues>({
    resolver: zodResolver(createVehicleFormSchema),
    defaultValues,
  });

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleOverlayPointer = useCallback(
    (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        onClose();
      }
    },
    [onClose]
  );

  const onSubmit = form.handleSubmit((values) => {
    const payload = mapVehicleCreatePayload({
      values,
      customerId,
      customerName,
    });

    createMutation.mutate(payload, {
      onSuccess: (vehicle) => {
        toast.success(t("saveSuccess"));
        onCreated?.(vehicle);
        onClose();
      },
      onError: () => {
        toast.error(t("saveError"));
      },
    });
  });

  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-3 md:p-6"
      role="presentation"
      onMouseDown={handleOverlayPointer}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-vehicle-title"
        className="flex h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-[24px] border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-900"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-gray-200 px-6 py-4 dark:border-gray-700">
          <div>
            <h2 id="create-vehicle-title" className="text-xl font-bold text-gray-900 dark:text-gray-100">
              {t("title")}
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{customerName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("closeAria")}
            className="rounded-full p-1.5 text-gray-500 hover:bg-slate-100 dark:text-gray-400 dark:hover:bg-gray-800"
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>
        {prefill?.requestVehicleName ? (
          <div className="border-b border-gray-200 bg-slate-50 px-6 py-3 dark:border-gray-700 dark:bg-gray-950">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-gray-500 dark:text-gray-400">
              {t("requestVehicleLabel")}
            </p>
            <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
              {t("requestVehicleValue", { value: prefill.requestVehicleName })}
            </p>
          </div>
        ) : null}

        <FormProvider {...form}>
          <form
            onSubmit={onSubmit}
            autoComplete="off"
            data-1p-ignore="true"
            data-lpignore="true"
            data-bwignore="true"
            data-form-type="other"
            className="flex min-h-0 flex-1 flex-col"
          >
            {phase === "search" ? (
              <CreateVehicleSearch
                companyId={companyId}
                shopId={shopId}
                locationLoading={locationLoading}
                defaultRegistrationStateCode={defaultRegistrationStateCode}
                defaultRegistrationState={defaultRegistrationState}
                prefill={prefill}
                onAdvance={() => setPhase("details")}
              />
            ) : (
              <CreateVehicleDetails
                companyId={companyId}
                shopId={shopId}
                locationLoading={locationLoading}
                prefill={prefill}
              />
            )}

            <div className="mt-auto flex shrink-0 items-center justify-between gap-2 border-t border-gray-200 bg-slate-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-950">
              {phase === "details" ? (
                <Button type="button" variant="white" onClick={() => setPhase("search")}>
                  {t("backToSearch")}
                </Button>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-2">
                <Button type="button" variant="white" onClick={onClose}>
                  {t("cancel")}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  loading={createMutation.isPending}
                  disabled={phase !== "details"}
                >
                  {t("submit")}
                </Button>
              </div>
            </div>
          </form>
        </FormProvider>
      </div>
    </div>,
    document.body
  );
}
