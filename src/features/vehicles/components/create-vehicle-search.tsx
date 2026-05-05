"use client";

import { useEffect, useRef, useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { useFormContext, useWatch } from "react-hook-form";

import type { VehicleLookupRecord } from "@/features/vehicles/lib/vehicle-lookup-types";
import { CopyValueButton } from "@/shared/components/ui/copy-value-button";

import {
  useVehicleSearchByLicensePlateMutation,
  useVehicleSearchByVinMutation,
  useVehicleStates,
} from "@/features/vehicles/hooks/use-create-vehicle";
import { useVehiclePrefillMatcher } from "@/features/vehicles/hooks/use-vehicle-prefill-matcher";
import { useVehicleYmm } from "@/features/vehicles/hooks/use-vehicle-ymm";
import type { CreateVehicleFormValues } from "@/features/vehicles/lib/create-vehicle-schema";
import type { VehicleCreatePrefill } from "@/features/vehicles/lib/vehicle-create-prefill";

interface CreateVehicleSearchProps {
  companyId: string | null;
  shopId: string | null;
  locationLoading: boolean;
  defaultRegistrationStateCode?: string | null;
  defaultRegistrationState?: string | null;
  prefill?: VehicleCreatePrefill;
  onAdvance: () => void;
}

function toTransmission(record: VehicleLookupRecord): string {
  const type = typeof record.TransmissionType === "string" ? record.TransmissionType : "";
  const speed = typeof record.TransmissionSpeed === "string" ? record.TransmissionSpeed : "";
  const mfr = typeof record.TransmissionMfrCode === "string" ? record.TransmissionMfrCode : "";
  if (type && speed && mfr) return `${type} (${speed} Speed, ${mfr})`;
  return type || "";
}

function splitVin(vin: string): string[] {
  const chars = vin.trim().toUpperCase().split("");
  return Array.from({ length: 17 }, (_, index) => chars[index] ?? "");
}

function getApiErrorMessage(error: unknown): string | null {
  if (!(error instanceof Error)) return null;
  const raw = error.message;
  const jsonStart = raw.indexOf("{");
  if (jsonStart >= 0) {
    const jsonChunk = raw.slice(jsonStart);
    try {
      const parsed = JSON.parse(jsonChunk) as { error?: unknown };
      if (typeof parsed.error === "string" && parsed.error.trim().length > 0) {
        return parsed.error;
      }
    } catch {
      // Fall through to raw message.
    }
  }
  return raw;
}

export function CreateVehicleSearch({
  companyId,
  shopId,
  locationLoading,
  defaultRegistrationStateCode,
  defaultRegistrationState,
  prefill,
  onAdvance,
}: CreateVehicleSearchProps) {
  const t = useTranslations("vehicles.create");
  const { setValue, control } = useFormContext<CreateVehicleFormValues>();

  const selectedState = useWatch({ control, name: "selectedState" });
  const searchLicensePlate = useWatch({ control, name: "searchLicensePlate" });
  const searchVin = useWatch({ control, name: "searchVin" });
  const year = useWatch({ control, name: "year" }) ?? "";
  const make = useWatch({ control, name: "make" }) ?? "";
  const model = useWatch({ control, name: "model" }) ?? "";
  const trim = useWatch({ control, name: "trim" }) ?? "";
  const engine = useWatch({ control, name: "engine" }) ?? "";

  const statesQuery = useVehicleStates("", companyId, shopId, locationLoading);
  const lpSearchMutation = useVehicleSearchByLicensePlateMutation(companyId, shopId);
  const vinSearchMutation = useVehicleSearchByVinMutation(companyId, shopId);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const ymm = useVehicleYmm({
    year,
    make,
    model,
    trim,
    engine,
    companyId,
    shopId,
    locationLoading,
  });

  const lookupError = lpSearchMutation.error ?? vinSearchMutation.error;
  const lookupErrorMessage = useMemo(
    () => submitError ?? getApiErrorMessage(lookupError),
    [lookupError, submitError]
  );
  const isSearching = lpSearchMutation.isPending || vinSearchMutation.isPending;
  const stateDefaultAttemptedRef = useRef(false);
  const vinCells = useMemo(() => splitVin(searchVin ?? ""), [searchVin]);
  const years = useMemo(() => {
    const thisYear = new Date().getFullYear();
    return Array.from({ length: 45 }, (_, index) => String(thisYear - index));
  }, []);

  useVehiclePrefillMatcher({
    prefill,
    year,
    make,
    model,
    trim,
    engine,
    makeOptions: ymm.makesQuery.data ?? [],
    modelOptions: ymm.modelsQuery.data ?? [],
    trimOptions: ymm.trimsQuery.data ?? [],
    engineOptions: ymm.enginesQuery.data ?? [],
    setValue,
  });

  useEffect(() => {
    if (stateDefaultAttemptedRef.current) return;
    const options = statesQuery.data ?? [];
    if (options.length === 0) return;

    stateDefaultAttemptedRef.current = true;
    if (selectedState) return;

    const preferredCode = defaultRegistrationStateCode?.trim().toUpperCase() ?? "";
    const preferredName = defaultRegistrationState?.trim().toLowerCase() ?? "";
    const match =
      options.find((state) => state.stateCode.trim().toUpperCase() === preferredCode) ??
      options.find((state) => state.state.trim().toLowerCase() === preferredName);

    if (match) {
      setValue("selectedState", match, { shouldDirty: false });
    }
  }, [
    defaultRegistrationState,
    defaultRegistrationStateCode,
    selectedState,
    setValue,
    statesQuery.data,
  ]);

  function applyLookup(record: VehicleLookupRecord) {
    setValue("year", record.Year != null ? String(record.Year) : "", { shouldDirty: true });
    setValue("make", record.Make ?? "", { shouldDirty: true });
    setValue("model", record.Model ?? "", { shouldDirty: true });
    setValue("trim", record.SubModel ?? "", { shouldDirty: true });
    setValue("engine", record.engine ?? "", { shouldDirty: true });
    setValue("vin", record.VIN ?? "", { shouldDirty: true });
    setValue("licensePlateNo", record.licensePlateNo ?? "", { shouldDirty: true });
    setValue("registrationState", record.state?.state ?? "", { shouldDirty: true });
    setValue("registrationStateCode", record.state?.stateCode ?? "", { shouldDirty: true });
    setValue("transmission", toTransmission(record), { shouldDirty: true });
    setValue("driveType", record.DriveType ?? "", { shouldDirty: true });
    setValue("apiResponse", record, { shouldDirty: true });
    setValue("isCarfaxConnected", Boolean(record.isCarfaxConnected), { shouldDirty: true });
    setValue("isMotorConnected", Boolean(record.VehicleID), { shouldDirty: true });
    setValue("vehicleCheck", true, { shouldDirty: true });
  }

  async function handleLicensePlateSearch() {
    if (!selectedState || !searchLicensePlate?.trim()) return;
    setSubmitError(null);
    try {
      const response = await lpSearchMutation.mutateAsync({
        licensePlateNo: searchLicensePlate.trim(),
        state: selectedState,
      });
      applyLookup(response.vehicle);
      onAdvance();
    } catch (error) {
      setSubmitError(getApiErrorMessage(error));
    }
  }

  async function handleVinSearch() {
    if (!searchVin?.trim()) return;
    setSubmitError(null);
    try {
      const response = await vinSearchMutation.mutateAsync(searchVin.trim());
      applyLookup(response.vehicle);
      onAdvance();
    } catch (error) {
      setSubmitError(getApiErrorMessage(error));
    }
  }

  function handleContinueWithDetails() {
    setValue("vehicleCheck", false, { shouldDirty: true });
    onAdvance();
  }

  return (
    <div className="space-y-4 overflow-y-auto px-4 py-4 md:px-6">
      <section className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{t("searchByPlateTitle")}</h3>
        <div className="mt-3 grid gap-2 md:grid-cols-[1fr_280px_auto]">
          <div className="group/copy-field relative">
            <input
              value={searchLicensePlate}
              onChange={(event) => setValue("searchLicensePlate", event.target.value, { shouldDirty: true })}
              placeholder={t("licensePlatePlaceholder")}
              className="h-10 w-full rounded-lg border border-gray-200 px-3 pr-10 text-sm focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900"
            />
            <CopyValueButton
              value={searchLicensePlate ?? ""}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            />
          </div>
          <select
            value={selectedState?._id ?? ""}
            onChange={(event) => {
              const next = statesQuery.data?.find((state) => state._id === event.target.value) ?? null;
              setValue("selectedState", next, { shouldDirty: true });
            }}
            className="h-10 rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900"
          >
            <option value="">{t("statePlaceholder")}</option>
            {(statesQuery.data ?? []).map((state) => (
              <option key={state._id} value={state._id}>
                {state.stateCode} - {state.state}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => void handleLicensePlateSearch()}
            disabled={isSearching || !selectedState || !searchLicensePlate?.trim()}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-teal-700 text-white hover:bg-teal-800 disabled:opacity-50"
            aria-label={t("searchByPlateAction")}
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      <section className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{t("searchByVinTitle")}</h3>
        <div className="mt-3 space-y-2">
          <div className="grid gap-2 md:grid-cols-[1fr_auto]">
            <div className="group/copy-field relative">
              <input
                value={searchVin}
                onChange={(event) => {
                  setValue(
                    "searchVin",
                    event.target.value.toUpperCase().replace(/[^A-HJ-NPR-Z0-9]/g, "").slice(0, 17),
                    {
                    shouldDirty: true,
                    }
                  );
                }}
                placeholder={t("vinPlaceholder")}
                maxLength={17}
                className="h-10 w-full rounded-lg border border-gray-200 px-3 pr-10 font-mono text-sm tracking-[0.2em] focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900"
              />
              <CopyValueButton
                value={searchVin ?? ""}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              />
            </div>
            <button
              type="button"
              onClick={() => void handleVinSearch()}
              disabled={isSearching || !searchVin?.trim()}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-teal-700 text-white hover:bg-teal-800 disabled:opacity-50"
              aria-label={t("searchByVinAction")}
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-[repeat(17,minmax(0,1fr))] gap-1">
            {vinCells.map((char, index) => (
              <div
                key={`${char}-${index}`}
                className="h-8 rounded-md border border-gray-200 bg-slate-50 text-center font-mono text-xs leading-8 text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
              >
                {char || " "}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{t("specifyVehicleDetailsTitle")}</h3>
        <div className="mt-3 grid gap-2 md:grid-cols-3">
          <select
            value={year}
            onChange={(event) => setValue("year", event.target.value, { shouldDirty: true })}
            className="h-10 rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900"
          >
            <option value="">{t("yearPlaceholder")}</option>
            {years.map((entry) => (
              <option key={entry} value={entry}>
                {entry}
              </option>
            ))}
          </select>
          <select
            value={make}
            onChange={(event) => setValue("make", event.target.value, { shouldDirty: true })}
            className="h-10 rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900"
          >
            <option value="">{t("makePlaceholder")}</option>
            {(ymm.makesQuery.data ?? []).map((entry) => (
              <option key={entry} value={entry}>
                {entry}
              </option>
            ))}
          </select>
          <select
            value={model}
            onChange={(event) => setValue("model", event.target.value, { shouldDirty: true })}
            className="h-10 rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900"
          >
            <option value="">{t("modelPlaceholder")}</option>
            {(ymm.modelsQuery.data ?? []).map((entry) => (
              <option key={entry} value={entry}>
                {entry}
              </option>
            ))}
          </select>
          <select
            value={trim}
            onChange={(event) => setValue("trim", event.target.value, { shouldDirty: true })}
            className="h-10 rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900"
          >
            <option value="">{t("trimPlaceholder")}</option>
            {(ymm.trimsQuery.data ?? []).map((entry) => (
              <option key={entry} value={entry}>
                {entry}
              </option>
            ))}
          </select>
          <select
            value={engine}
            onChange={(event) => setValue("engine", event.target.value, { shouldDirty: true })}
            className="h-10 rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900 md:col-span-2"
          >
            <option value="">{t("enginePlaceholder")}</option>
            {(ymm.enginesQuery.data ?? []).map((entry) => (
              <option key={entry} value={entry}>
                {entry}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleContinueWithDetails}
            disabled={!year || !make || !model}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-teal-700 text-white hover:bg-teal-800 disabled:opacity-50"
            aria-label={t("continueWithDetailsAction")}
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {lookupErrorMessage ? (
        <p className="text-sm text-red-600 dark:text-red-400">{lookupErrorMessage}</p>
      ) : null}
    </div>
  );
}
