"use client";

import { useEffect, useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useFormContext, useWatch } from "react-hook-form";

import type { VehicleLookupRecord } from "@/features/vehicles/lib/vehicle-lookup-types";
import { CopyValueButton } from "@/shared/components/ui/copy-value-button";
import { TagPicker } from "@/shared/components/ui/tag-picker";

import { useVehicleColorTags, useVehicleStates, useVehicleTags } from "@/features/vehicles/hooks/use-create-vehicle";
import { useVehiclePrefillMatcher } from "@/features/vehicles/hooks/use-vehicle-prefill-matcher";
import { useVehicleYmm } from "@/features/vehicles/hooks/use-vehicle-ymm";
import type { CreateVehicleFormValues } from "@/features/vehicles/lib/create-vehicle-schema";
import type { VehicleCreatePrefill } from "@/features/vehicles/lib/vehicle-create-prefill";
import { compareTagsByName, normalizeVehicleTag } from "@/shared/lib/tag-domain";

interface CreateVehicleDetailsProps {
  companyId: string | null;
  shopId: string | null;
  locationLoading: boolean;
  prefill?: VehicleCreatePrefill;
}

function splitVin(vin: string): string[] {
  const chars = vin.trim().toUpperCase().split("");
  return Array.from({ length: 17 }, (_, index) => chars[index] ?? "");
}

function getTransmissionOption(record: VehicleLookupRecord | null): string {
  if (!record) return "";
  const type = typeof record.TransmissionType === "string" ? record.TransmissionType.trim() : "";
  const speed = typeof record.TransmissionSpeed === "string" ? record.TransmissionSpeed.trim() : "";
  const mfr = typeof record.TransmissionMfrCode === "string" ? record.TransmissionMfrCode.trim() : "";
  if (type && speed && mfr) return `${type} (${speed} Speed, ${mfr})`;
  if (type && speed) return `${type} (${speed} Speed)`;
  return type;
}

export function CreateVehicleDetails({
  companyId,
  shopId,
  locationLoading,
  prefill,
}: CreateVehicleDetailsProps) {
  const t = useTranslations("vehicles.create");
  const locale = useLocale();
  const { setValue, control } = useFormContext<CreateVehicleFormValues>();

  const year = useWatch({ control, name: "year" }) ?? "";
  const make = useWatch({ control, name: "make" }) ?? "";
  const model = useWatch({ control, name: "model" }) ?? "";
  const trim = useWatch({ control, name: "trim" }) ?? "";
  const vin = useWatch({ control, name: "vin" }) ?? "";
  const engine = useWatch({ control, name: "engine" }) ?? "";
  const mileage = useWatch({ control, name: "mileage" }) ?? "";
  const mileageUnit = useWatch({ control, name: "mileageUnit" }) ?? "km";
  const tags = useWatch({ control, name: "tags" }) ?? [];
  const selectedColor = useWatch({ control, name: "color" }) ?? "";
  const selectedState = useWatch({ control, name: "selectedState" });
  const licensePlateNo = useWatch({ control, name: "licensePlateNo" }) ?? "";
  const registrationStateCode = useWatch({ control, name: "registrationStateCode" }) ?? "";
  const registrationState = useWatch({ control, name: "registrationState" }) ?? "";
  const unitNumber = useWatch({ control, name: "unitNumber" }) ?? "";
  const transmission = useWatch({ control, name: "transmission" }) ?? "";
  const driveType = useWatch({ control, name: "driveType" }) ?? "";
  const notes = useWatch({ control, name: "notes" }) ?? "";
  const apiResponse = useWatch({ control, name: "apiResponse" }) ?? null;
  const vehicleName = [year, make, model, trim].filter(Boolean).join(" ").trim();

  const colorQuery = useVehicleColorTags(companyId, shopId, locationLoading);
  const statesQuery = useVehicleStates("", companyId, shopId, locationLoading);
  const tagsQuery = useVehicleTags(companyId, shopId, locationLoading);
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

  const transmissionOptions = useMemo(() => {
    const unique = new Set<string>();
    const fromApiResponse = getTransmissionOption(apiResponse as VehicleLookupRecord | null);
    const options = [fromApiResponse, transmission].filter(Boolean);
    return options.filter((option) => {
      if (unique.has(option)) return false;
      unique.add(option);
      return true;
    });
  }, [apiResponse, transmission]);
  const driveTypes = useMemo(() => {
    const unique = new Set<string>();
    const fromQuery = (ymm.driveTypesQuery.data ?? []).map((entry) => entry.value);
    const fromLookup =
      apiResponse && typeof (apiResponse as VehicleLookupRecord).DriveType === "string"
        ? (apiResponse as VehicleLookupRecord).DriveType?.trim() ?? ""
        : "";
    return [...fromQuery, fromLookup, driveType]
      .filter((entry): entry is string => Boolean(entry && entry.trim().length > 0))
      .filter((entry) => {
        if (unique.has(entry)) return false;
        unique.add(entry);
        return true;
      });
  }, [apiResponse, driveType, ymm.driveTypesQuery.data]);
  const availableVehicleTags = useMemo(
    () => (tagsQuery.data ?? []).map(normalizeVehicleTag).sort(compareTagsByName),
    [tagsQuery.data]
  );
  const years = useMemo(() => {
    const thisYear = new Date().getFullYear();
    return Array.from({ length: 45 }, (_, index) => String(thisYear - index));
  }, []);
  const selectedStateId = useMemo(() => {
    if (selectedState?._id) return selectedState._id;
    const code = registrationStateCode.trim().toUpperCase();
    const name = registrationState.trim().toLowerCase();
    const states = statesQuery.data ?? [];
    const matched =
      states.find((state) => state.stateCode.trim().toUpperCase() === code) ??
      states.find((state) => state.state.trim().toLowerCase() === name);
    return matched?._id ?? "";
  }, [registrationState, registrationStateCode, selectedState?._id, statesQuery.data]);

  const vinCells = splitVin(vin);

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
    if (!selectedStateId || selectedState?._id === selectedStateId) return;
    const next = (statesQuery.data ?? []).find((state) => state._id === selectedStateId);
    if (!next) return;
    setValue("selectedState", next, { shouldDirty: false });
  }, [selectedState?._id, selectedStateId, setValue, statesQuery.data]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 md:px-6">
      <h3 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">{vehicleName || t("detailsDraftTitle")}</h3>

      <div className="mt-4 grid gap-3 md:grid-cols-4">
        <select
          value={year}
          onChange={(event) => {
            setValue("year", event.target.value, { shouldDirty: true });
            setValue("make", "", { shouldDirty: true });
            setValue("model", "", { shouldDirty: true });
            setValue("trim", "", { shouldDirty: true });
            setValue("engine", "", { shouldDirty: true });
          }}
          className="h-10 rounded-lg border border-gray-200 px-3 text-sm dark:border-gray-700 dark:bg-gray-900"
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
          onChange={(event) => {
            setValue("make", event.target.value, { shouldDirty: true });
            setValue("model", "", { shouldDirty: true });
            setValue("trim", "", { shouldDirty: true });
            setValue("engine", "", { shouldDirty: true });
          }}
          className="h-10 rounded-lg border border-gray-200 px-3 text-sm dark:border-gray-700 dark:bg-gray-900"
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
          onChange={(event) => {
            setValue("model", event.target.value, { shouldDirty: true });
            setValue("trim", "", { shouldDirty: true });
            setValue("engine", "", { shouldDirty: true });
          }}
          className="h-10 rounded-lg border border-gray-200 px-3 text-sm dark:border-gray-700 dark:bg-gray-900"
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
          onChange={(event) => {
            setValue("trim", event.target.value, { shouldDirty: true });
            setValue("engine", "", { shouldDirty: true });
          }}
          className="h-10 rounded-lg border border-gray-200 px-3 text-sm dark:border-gray-700 dark:bg-gray-900"
        >
          <option value="">{t("trimPlaceholder")}</option>
          {(ymm.trimsQuery.data ?? []).map((entry) => (
            <option key={entry} value={entry}>
              {entry}
            </option>
          ))}
        </select>
      </div>

      <section className="mt-4 rounded-lg border border-gray-200 p-4 dark:border-gray-700">
        <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{t("vehicleDetailsTitle")}</h4>
        <div className="mt-3">
          <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">{t("vinLabel")}</label>
          <div className="group/copy-field relative mb-2">
            <input
              value={vin}
              onChange={(event) =>
                setValue("vin", event.target.value.toUpperCase().replace(/[^A-HJ-NPR-Z0-9]/g, "").slice(0, 17), {
                  shouldDirty: true,
                })
              }
              placeholder={t("vinPlaceholder")}
              maxLength={17}
              className="h-10 w-full rounded-lg border border-gray-200 px-3 pr-10 font-mono text-sm tracking-[0.2em] focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900"
            />
            <CopyValueButton value={vin} className="absolute right-3 top-1/2 -translate-y-1/2" />
          </div>
          <div className="grid grid-cols-[repeat(17,minmax(0,1fr))] gap-1">
            {vinCells.map((char, index) => (
              <div key={`${char}-${index}`} className="h-8 rounded-md border border-gray-200 bg-slate-50 text-center font-mono text-xs leading-8 text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200">
                {char || " "}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <div className="group/copy-field relative">
            <input
              value={licensePlateNo}
              onChange={(event) => setValue("licensePlateNo", event.target.value, { shouldDirty: true })}
              placeholder={t("licensePlatePlaceholder")}
              className="h-10 w-full rounded-lg border border-gray-200 px-3 pr-10 text-sm dark:border-gray-700 dark:bg-gray-900"
            />
            <CopyValueButton value={licensePlateNo} className="absolute right-3 top-1/2 -translate-y-1/2" />
          </div>
          <select
            value={selectedStateId}
            onChange={(event) => {
              const next = (statesQuery.data ?? []).find((state) => state._id === event.target.value) ?? null;
              setValue("selectedState", next, { shouldDirty: true });
              setValue("registrationStateCode", next?.stateCode ?? "", { shouldDirty: true });
              setValue("registrationState", next?.state ?? "", { shouldDirty: true });
            }}
            className="h-10 rounded-lg border border-gray-200 px-3 text-sm dark:border-gray-700 dark:bg-gray-900 md:col-span-2"
          >
            <option value="">{t("statePlaceholder")}</option>
            {(statesQuery.data ?? []).map((state) => (
              <option key={state._id} value={state._id}>
                {state.stateCode} - {state.state}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <select
            value={engine}
            onChange={(event) => setValue("engine", event.target.value, { shouldDirty: true })}
            className="h-10 rounded-lg border border-gray-200 px-3 text-sm dark:border-gray-700 dark:bg-gray-900 md:col-span-2"
          >
            <option value="">{t("enginePlaceholder")}</option>
            {(ymm.enginesQuery.data ?? []).map((entry) => (
              <option key={entry} value={entry}>
                {entry}
              </option>
            ))}
          </select>
          <select value={selectedColor} onChange={(e) => setValue("color", e.target.value, { shouldDirty: true })} className="h-10 rounded-lg border border-gray-200 px-3 text-sm dark:border-gray-700 dark:bg-gray-900">
            <option value="">{t("colorPlaceholder")}</option>
            {(colorQuery.data ?? []).map((color, index) => (
              <option key={color._id ?? `${color.name}-${index}`} value={color.name}>
                {color.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <input
            value={mileage}
            onChange={(event) => setValue("mileage", event.target.value.replace(/[^\d]/g, ""), { shouldDirty: true })}
            placeholder={t("mileagePlaceholder")}
            className="h-10 rounded-lg border border-gray-200 px-3 text-sm dark:border-gray-700 dark:bg-gray-900"
          />
          <select value={mileageUnit} onChange={(event) => setValue("mileageUnit", event.target.value as "km" | "mi", { shouldDirty: true })} className="h-10 rounded-lg border border-gray-200 px-3 text-sm dark:border-gray-700 dark:bg-gray-900">
            <option value="km">{t("unitsKilometers")}</option>
            <option value="mi">{t("unitsMiles")}</option>
          </select>
          <input value={unitNumber} onChange={(e) => setValue("unitNumber", e.target.value, { shouldDirty: true })} placeholder={t("unitNumberPlaceholder")} className="h-10 rounded-lg border border-gray-200 px-3 text-sm dark:border-gray-700 dark:bg-gray-900" />
        </div>

        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <select
            value={transmission}
            onChange={(event) => setValue("transmission", event.target.value, { shouldDirty: true })}
            className="h-10 rounded-lg border border-gray-200 px-3 text-sm dark:border-gray-700 dark:bg-gray-900"
          >
            <option value="">{t("transmissionPlaceholder")}</option>
            {transmissionOptions.map((entry) => (
              <option key={entry} value={entry}>
                {entry}
              </option>
            ))}
          </select>
          <select value={driveType} onChange={(e) => setValue("driveType", e.target.value, { shouldDirty: true })} className="h-10 rounded-lg border border-gray-200 px-3 text-sm dark:border-gray-700 dark:bg-gray-900">
            <option value="">{t("driveTypePlaceholder")}</option>
            {driveTypes.map((entry) => (
              <option key={entry} value={entry}>
                {entry}
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className="mt-4 rounded-lg border border-gray-200 p-4 dark:border-gray-700">
        <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{t("additionalDetailsTitle")}</h4>
        <label className="mt-3 mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">{t("notesLabel")}</label>
        <textarea
          value={notes}
          onChange={(event) => setValue("notes", event.target.value, { shouldDirty: true })}
          placeholder={t("notesPlaceholder")}
          rows={4}
          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
        />
        <label className="mt-3 mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
          {t("tagsLabel")}
        </label>
        <TagPicker
          options={availableVehicleTags.map((tag) => ({
            id: tag.id,
            label: tag.name,
            color: tag.color,
            scope: tag.scope,
          }))}
          selectedIds={tags.map((tag) => tag._id).filter((tagId): tagId is string => !!tagId)}
          onToggle={(id) => {
            const selected = availableVehicleTags.find((tag) => tag.id === id);
            if (!selected) return;
            const exists = tags.some((tag) => tag._id === selected.id);
            const next = exists
              ? tags.filter((tag) => tag._id !== selected.id)
              : [
                  ...tags,
                  {
                    _id: selected.id,
                    name: selected.name,
                    color: selected.color ?? "",
                    type: "vehicle" as const,
                  },
                ];
            setValue("tags", next, { shouldDirty: true });
          }}
          isLoading={tagsQuery.isFetching}
          loadingLabel={t("tagsLoading")}
          emptyLabel={t("noTags")}
          searchPlaceholder={t("tagsSearchPlaceholder")}
          searchLabel={t("tagsSearchLabel")}
        />
      </section>

      <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
        {t("summaryLine", {
          vehicleName: vehicleName || t("detailsDraftTitle"),
          mileage:
            mileage.trim().length > 0 ? new Intl.NumberFormat(locale).format(Number(mileage)) : t("noneLabel"),
          mileageUnit,
        })}
      </p>
    </div>
  );
}
