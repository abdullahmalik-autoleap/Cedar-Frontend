"use client";

import { useEffect, useRef } from "react";
import type { UseFormSetValue } from "react-hook-form";

import type { CreateVehicleFormValues } from "@/features/vehicles/lib/create-vehicle-schema";
import type { VehicleCreatePrefill } from "@/features/vehicles/lib/vehicle-create-prefill";

interface UseVehiclePrefillMatcherArgs {
  prefill?: VehicleCreatePrefill;
  year: string;
  make: string;
  model: string;
  trim: string;
  engine: string;
  makeOptions: string[];
  modelOptions: string[];
  trimOptions: string[];
  engineOptions: string[];
  setValue: UseFormSetValue<CreateVehicleFormValues>;
}

function normalizeValue(value: string | undefined): string {
  return value?.trim().toLowerCase() ?? "";
}

function findCaseInsensitiveMatch(options: string[], desired: string): string | null {
  const desiredValue = normalizeValue(desired);
  if (!desiredValue) return null;

  const match =
    options.find((option) => normalizeValue(option) === desiredValue) ??
    options.find((option) => normalizeValue(option).includes(desiredValue));

  return match ?? null;
}

export function useVehiclePrefillMatcher({
  prefill,
  year,
  make,
  model,
  trim,
  engine,
  makeOptions,
  modelOptions,
  trimOptions,
  engineOptions,
  setValue,
}: UseVehiclePrefillMatcherArgs) {
  const didApplyYearRef = useRef(false);
  const didApplyMakeRef = useRef(false);
  const didApplyModelRef = useRef(false);
  const didApplyTrimRef = useRef(false);
  const didApplyEngineRef = useRef(false);

  useEffect(() => {
    if (didApplyYearRef.current) return;
    const yearPrefill = prefill?.year?.trim();
    if (!yearPrefill) {
      didApplyYearRef.current = true;
      return;
    }
    if (year.trim().length > 0) {
      didApplyYearRef.current = true;
      return;
    }
    setValue("year", yearPrefill, { shouldDirty: false, shouldValidate: false });
    didApplyYearRef.current = true;
  }, [prefill?.year, setValue, year]);

  useEffect(() => {
    if (didApplyMakeRef.current) return;
    const makePrefill = prefill?.make?.trim();
    if (!makePrefill) {
      didApplyMakeRef.current = true;
      return;
    }
    if (make.trim().length > 0) {
      didApplyMakeRef.current = true;
      return;
    }
    if (makeOptions.length === 0) return;

    const match = findCaseInsensitiveMatch(makeOptions, makePrefill);
    if (!match) {
      didApplyMakeRef.current = true;
      return;
    }
    setValue("make", match, { shouldDirty: false, shouldValidate: false });
    didApplyMakeRef.current = true;
  }, [make, makeOptions, prefill?.make, setValue]);

  useEffect(() => {
    if (didApplyModelRef.current) return;
    const modelPrefill = prefill?.model?.trim();
    if (!modelPrefill) {
      didApplyModelRef.current = true;
      return;
    }
    if (model.trim().length > 0) {
      didApplyModelRef.current = true;
      return;
    }
    if (modelOptions.length === 0) return;

    const match = findCaseInsensitiveMatch(modelOptions, modelPrefill);
    if (!match) {
      didApplyModelRef.current = true;
      return;
    }
    setValue("model", match, { shouldDirty: false, shouldValidate: false });
    didApplyModelRef.current = true;
  }, [model, modelOptions, prefill?.model, setValue]);

  useEffect(() => {
    if (didApplyTrimRef.current) return;
    const trimPrefill = prefill?.trim?.trim();
    if (!trimPrefill) {
      didApplyTrimRef.current = true;
      return;
    }
    if (trim.trim().length > 0) {
      didApplyTrimRef.current = true;
      return;
    }
    if (trimOptions.length === 0) return;

    const match = findCaseInsensitiveMatch(trimOptions, trimPrefill);
    if (!match) {
      didApplyTrimRef.current = true;
      return;
    }
    setValue("trim", match, { shouldDirty: false, shouldValidate: false });
    didApplyTrimRef.current = true;
  }, [prefill?.trim, setValue, trim, trimOptions]);

  useEffect(() => {
    if (didApplyEngineRef.current) return;
    const enginePrefill = prefill?.engine?.trim();
    if (!enginePrefill) {
      didApplyEngineRef.current = true;
      return;
    }
    if (engine.trim().length > 0) {
      didApplyEngineRef.current = true;
      return;
    }
    if (engineOptions.length === 0) return;

    const match = findCaseInsensitiveMatch(engineOptions, enginePrefill);
    if (!match) {
      didApplyEngineRef.current = true;
      return;
    }
    setValue("engine", match, { shouldDirty: false, shouldValidate: false });
    didApplyEngineRef.current = true;
  }, [engine, engineOptions, prefill?.engine, setValue]);
}
