"use client"; // Client: form fields, controlled search UI

import { useEffect, useMemo, useRef, useState } from "react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { useTranslations } from "next-intl";

import type {
  AppointmentCreateInitResponse,
  Customer,
  CustomerVehicleDetail,
} from "@/features/calendar/types";

interface VehicleOdometerReading {
  reading?: number;
  readingDate?: string;
  mileageMeasuringUnit?: string;
}

import type { AppointmentCreateFormValues } from "@/features/calendar/lib/create-appointment-schema";

const AUTOFILL_IGNORE_ATTRS = {
  autoComplete: "off",
  "data-1p-ignore": "true",
  "data-lpignore": "true",
  "data-bwignore": "true",
  "data-form-type": "other",
} as const;

interface CreateAppointmentPanelFieldsProps {
  init: AppointmentCreateInitResponse | undefined;
  customerSearch: string;
  onCustomerSearchChange: (q: string) => void;
  customers: Customer[];
  customersFetching: boolean;
  customerSearchEnabled: boolean;
  onPickCustomer: (c: Customer) => void;
  onClearCustomer: () => void;
  selectedCustomer: Customer | null;
  vehicles: CustomerVehicleDetail[];
  vehiclesFetching: boolean;
  vehiclesError: boolean;
  selectedVehicle: CustomerVehicleDetail | null;
  onOpenCreateCustomer: (query: string) => void;
  onOpenCreateVehicle: () => void;
  requestVehicleHint?: string;
}

export function CreateAppointmentPanelFields({
  init,
  customerSearch,
  onCustomerSearchChange,
  customers,
  customersFetching,
  customerSearchEnabled,
  onPickCustomer,
  onClearCustomer,
  selectedCustomer,
  vehicles,
  vehiclesFetching,
  vehiclesError,
  selectedVehicle,
  onOpenCreateCustomer,
  onOpenCreateVehicle,
  requestVehicleHint,
}: CreateAppointmentPanelFieldsProps) {
  const t = useTranslations("calendar.createAppointment");
  const { control, register, formState, setValue } = useFormContext<AppointmentCreateFormValues>();
  const { errors } = formState;
  const titleValue = useWatch({ control, name: "title" });
  const shouldShowRequiredErrors = formState.submitCount > 0;
  const previousAutoTitleRef = useRef<string | null>(null);
  const customerOptionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const customerSearchInputRef = useRef<HTMLInputElement>(null);
  const vehicleSearchInputRef = useRef<HTMLInputElement>(null);
  const [activeCustomerIndex, setActiveCustomerIndex] = useState(-1);
  const [hasKeyboardNavigatedOptions, setHasKeyboardNavigatedOptions] = useState(false);
  const [vehicleSearch, setVehicleSearch] = useState("");
  const [vehiclePickerOpen, setVehiclePickerOpen] = useState(false);
  const [activeVehicleIndex, setActiveVehicleIndex] = useState(-1);
  const [hasVehicleKeyboardNavigated, setHasVehicleKeyboardNavigated] = useState(false);

  const customerResultsListId = "appt-customer-results";
  const customerErrorId = "appt-customer-error";
  const vehicleErrorId = "appt-vehicle-error";
  const dateErrorId = "appt-date-error";
  const endTimeErrorId = "appt-end-error";
  const techErrorId = "appt-tech-error";
  const titleErrorId = "appt-title-error";
  const showCustomerResults = customerSearchEnabled && customers.length > 0;
  const showVehicleSearch = vehicles.length > 25;
  const concernsFieldArray = useFieldArray({
    control,
    name: "concerns",
  });

  const techs = useMemo(
    () => (init?.technicians ?? []).filter((tech) => tech.isInActive !== true),
    [init]
  );
  const filteredVehicles = useMemo(() => {
    const query = vehicleSearch.trim().toLowerCase();
    if (query.length === 0) return vehicles;

    return vehicles.filter((vehicle) => {
      const yearMakeModel = [vehicle.year, vehicle.make, vehicle.model].filter(Boolean).join(" ");
      const searchable = [
        vehicle.vehicleName,
        vehicle.name,
        yearMakeModel,
        vehicle.licensePlateNo,
        vehicle.VIN,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchable.includes(query);
    });
  }, [vehicleSearch, vehicles]);
  const effectiveActiveCustomerIndex =
    showCustomerResults && customers.length > 0
      ? activeCustomerIndex >= 0 && activeCustomerIndex < customers.length
        ? activeCustomerIndex
        : 0
      : -1;
  const effectiveActiveVehicleIndex =
    vehiclePickerOpen && filteredVehicles.length > 0
      ? activeVehicleIndex >= 0 && activeVehicleIndex < filteredVehicles.length
        ? activeVehicleIndex
        : 0
      : -1;
  const selectActiveCustomer = () => {
    const selectedIndex = effectiveActiveCustomerIndex >= 0 ? effectiveActiveCustomerIndex : 0;
    const selectedOption = customers[selectedIndex];
    if (!selectedOption) return;
    setVehicleSearch("");
    setVehiclePickerOpen(true);
    setActiveVehicleIndex(0);
    setHasVehicleKeyboardNavigated(false);
    onPickCustomer(selectedOption);
    queueMicrotask(() => {
      vehicleSearchInputRef.current?.focus();
    });
  };

  useEffect(() => {
    if (!selectedCustomer || !selectedVehicle) return;
    const customerName = selectedCustomer.fullName.trim();
    const vehicleLabel = (selectedVehicle.vehicleName ?? selectedVehicle.name ?? "").trim();
    if (customerName === "" || vehicleLabel === "") return;

    const possessiveName = customerName.toLowerCase().endsWith("s")
      ? `${customerName}'`
      : `${customerName}'s`;
    const nextAutoTitle = `${possessiveName} ${vehicleLabel}`;
    const currentTitle = (titleValue ?? "").trim();
    const previousAutoTitle = previousAutoTitleRef.current;
    const userOverrodeTitle =
      currentTitle !== "" &&
      previousAutoTitle !== null &&
      currentTitle !== previousAutoTitle;

    if (userOverrodeTitle) return;

    setValue("title", nextAutoTitle, {
      shouldDirty: currentTitle !== nextAutoTitle,
      shouldValidate: shouldShowRequiredErrors,
    });
    previousAutoTitleRef.current = nextAutoTitle;
  }, [selectedCustomer, selectedVehicle, setValue, shouldShowRequiredErrors, titleValue]);

  useEffect(() => {
    if (!showCustomerResults) return;
    if (effectiveActiveCustomerIndex < 0) return;
    const activeOption = customerOptionRefs.current[effectiveActiveCustomerIndex];
    activeOption?.scrollIntoView({ block: "nearest" });
  }, [effectiveActiveCustomerIndex, showCustomerResults]);

  useEffect(() => {
    if (selectedCustomer) return;
    customerSearchInputRef.current?.focus();
  }, [selectedCustomer]);

  const selectActiveVehicle = () => {
    const selectedIndex = effectiveActiveVehicleIndex >= 0 ? effectiveActiveVehicleIndex : 0;
    const vehicle = filteredVehicles[selectedIndex];
    if (!vehicle) return;
    setValue("vehicleId", vehicle._id, {
      shouldValidate: shouldShowRequiredErrors,
      shouldDirty: true,
    });
    setVehiclePickerOpen(false);
    setVehicleSearch("");
    setHasVehicleKeyboardNavigated(false);
  };

  const clearVehicleSelection = () => {
    setValue("vehicleId", "", {
      shouldValidate: shouldShowRequiredErrors,
      shouldDirty: true,
    });
    setVehicleSearch("");
    setVehiclePickerOpen(true);
    setHasVehicleKeyboardNavigated(false);
    queueMicrotask(() => {
      vehicleSearchInputRef.current?.focus();
    });
  };

  return (
    <div className="grid flex-1 grid-cols-1 gap-5 overflow-y-auto px-8 py-6 md:grid-cols-2">
      <div className="md:col-span-2">
        <label htmlFor="appt-customer-search" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
          {t("customerLabel")}
        </label>
        {selectedCustomer ? (
          <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-900">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {selectedCustomer.fullName}
              </p>
              <button
                type="button"
                onClick={() => {
                  setVehicleSearch("");
                  setVehiclePickerOpen(false);
                  setActiveVehicleIndex(-1);
                  setHasVehicleKeyboardNavigated(false);
                  onClearCustomer();
                }}
                aria-label={t("clearSelectedCustomer")}
                className="inline-flex h-7 items-center rounded-lg border border-transparent px-2 text-xs font-semibold text-gray-500 transition-colors hover:bg-slate-100 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-600 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200 dark:focus:ring-teal-400"
              >
                {t("clearSelection")}
              </button>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {selectedCustomer.phone?.trim() || "—"}
            </p>
          </div>
        ) : (
          <input
            id="appt-customer-search"
            ref={customerSearchInputRef}
            type="search"
            {...AUTOFILL_IGNORE_ATTRS}
            value={customerSearch}
            onChange={(e) => {
              setHasKeyboardNavigatedOptions(false);
              onCustomerSearchChange(e.target.value);
            }}
            onKeyDown={(e) => {
              if (!showCustomerResults) return;

              if (e.key === "ArrowDown") {
                e.preventDefault();
                setHasKeyboardNavigatedOptions(true);
                setActiveCustomerIndex((prev) => (prev + 1) % customers.length);
                return;
              }

              if (e.key === "ArrowUp") {
                e.preventDefault();
                setHasKeyboardNavigatedOptions(true);
                setActiveCustomerIndex((prev) => {
                  if (prev <= 0) return customers.length - 1;
                  return prev - 1;
                });
                return;
              }

              if (e.key === "Home") {
                e.preventDefault();
                setHasKeyboardNavigatedOptions(true);
                setActiveCustomerIndex(0);
                return;
              }

              if (e.key === "End") {
                e.preventDefault();
                setHasKeyboardNavigatedOptions(true);
                setActiveCustomerIndex(customers.length - 1);
                return;
              }

              if (e.key === "Escape") {
                e.preventDefault();
                setActiveCustomerIndex(-1);
                return;
              }

              const shouldSelectWithSpace = e.key === " " && hasKeyboardNavigatedOptions;
              if (e.key === "Enter" || shouldSelectWithSpace) {
                e.preventDefault();
                selectActiveCustomer();
              }
            }}
            placeholder={t("customerPlaceholder")}
            role="combobox"
            aria-autocomplete="list"
            aria-controls={customerResultsListId}
            aria-expanded={showCustomerResults}
            aria-activedescendant={
              showCustomerResults && effectiveActiveCustomerIndex >= 0 && customers[effectiveActiveCustomerIndex]
                ? `appt-customer-option-${customers[effectiveActiveCustomerIndex]?._id}`
                : undefined
            }
            aria-invalid={shouldShowRequiredErrors && errors.customerId ? "true" : "false"}
            aria-describedby={shouldShowRequiredErrors && errors.customerId ? customerErrorId : undefined}
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-teal-400"
          />
        )}
        {!customerSearchEnabled && customerSearch.trim().length > 0 && customerSearch.trim().length < 2 ? (
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{t("customerSearchHint")}</p>
        ) : null}
        {customerSearchEnabled && customersFetching ? (
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{t("customerSearching")}</p>
        ) : null}
        {customerSearchEnabled && !customersFetching && customers.length === 0 ? (
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <p className="text-xs text-gray-500 dark:text-gray-400">{t("customerNoResults")}</p>
            <button
              type="button"
              onClick={() => onOpenCreateCustomer(customerSearch.trim())}
              className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-100 dark:border-teal-800 dark:bg-teal-900/40 dark:text-teal-300 dark:hover:bg-teal-900/60"
            >
              {t("createCustomerFromRequestAction", { query: customerSearch.trim() })}
            </button>
          </div>
        ) : null}
        {!selectedCustomer && showCustomerResults ? (
          <ul
            id={customerResultsListId}
            className="mt-1 max-h-40 overflow-auto rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900"
            role="listbox"
            aria-label={t("customerResultsLabel")}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setHasKeyboardNavigatedOptions(true);
                setActiveCustomerIndex((prev) => (prev + 1) % customers.length);
                return;
              }

              if (e.key === "ArrowUp") {
                e.preventDefault();
                setHasKeyboardNavigatedOptions(true);
                setActiveCustomerIndex((prev) => {
                  if (prev <= 0) return customers.length - 1;
                  return prev - 1;
                });
                return;
              }

              if (e.key === "Home") {
                e.preventDefault();
                setHasKeyboardNavigatedOptions(true);
                setActiveCustomerIndex(0);
                return;
              }

              if (e.key === "End") {
                e.preventDefault();
                setHasKeyboardNavigatedOptions(true);
                setActiveCustomerIndex(customers.length - 1);
                return;
              }

              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                selectActiveCustomer();
              }
            }}
          >
            {customers.map((c, index) => (
              <li key={c._id} role="none">
                <button
                  id={`appt-customer-option-${c._id}`}
                  ref={(element) => {
                    customerOptionRefs.current[index] = element;
                  }}
                  type="button"
                  role="option"
                  tabIndex={-1}
                  aria-selected={index === effectiveActiveCustomerIndex}
                  onMouseEnter={() => setActiveCustomerIndex(index)}
                  onFocus={() => setActiveCustomerIndex(index)}
                  onClick={() => {
                    setVehicleSearch("");
                    setVehiclePickerOpen(true);
                    setActiveVehicleIndex(0);
                    setHasVehicleKeyboardNavigated(false);
                    onPickCustomer(c);
                    queueMicrotask(() => {
                      vehicleSearchInputRef.current?.focus();
                    });
                  }}
                  className={`flex w-full flex-col gap-0.5 px-3 py-2 text-left text-sm transition-colors ${
                    index === effectiveActiveCustomerIndex
                      ? "bg-teal-700 text-white dark:bg-teal-500"
                      : "hover:bg-slate-50 dark:hover:bg-gray-800"
                  }`}
                >
                  <span
                    className={`font-medium ${
                      index === effectiveActiveCustomerIndex
                        ? "text-white"
                        : "text-gray-900 dark:text-gray-100"
                    }`}
                  >
                    {c.fullName}
                  </span>
                  <span
                    className={`text-xs ${
                      index === effectiveActiveCustomerIndex
                        ? "text-teal-50"
                        : "text-gray-500 dark:text-gray-400"
                    }`}
                  >
                    {[c.phone, c.email].filter(Boolean).join(" · ")}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        {shouldShowRequiredErrors && errors.customerId ? (
          <p id={customerErrorId} className="mt-1 text-xs text-red-600 dark:text-red-400">
            {t("customerRequired")}
          </p>
        ) : null}
      </div>

      <input type="hidden" {...register("customerId")} />
      <input type="hidden" {...register("vehicleId")} />

      <div className="md:col-span-2">
        <label htmlFor="appt-vehicle" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
          {t("vehicleLabel")}
        </label>
        {selectedVehicle ? (
          <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-900">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {getVehiclePrimaryLabel(selectedVehicle)}
              </p>
              <button
                type="button"
                onClick={clearVehicleSelection}
                aria-label={t("clearSelectedVehicle")}
                className="inline-flex h-7 items-center rounded-lg border border-transparent px-2 text-xs font-semibold text-gray-500 transition-colors hover:bg-slate-100 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-600 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200 dark:focus:ring-teal-400"
              >
                {t("clearSelection")}
              </button>
            </div>
            {getVehicleSecondaryDetails(selectedVehicle) ? (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {getVehicleSecondaryDetails(selectedVehicle)}
              </p>
            ) : null}
          </div>
        ) : (
          <input
            id="appt-vehicle"
            ref={vehicleSearchInputRef}
            type="search"
            {...AUTOFILL_IGNORE_ATTRS}
            value={vehicleSearch}
            onChange={(event) => {
              setVehicleSearch(event.target.value);
              setVehiclePickerOpen(true);
              setHasVehicleKeyboardNavigated(false);
            }}
            onFocus={() => {
              if (!selectedCustomer) return;
              setVehiclePickerOpen(true);
            }}
            onKeyDown={(event) => {
              if (!selectedCustomer || !vehiclePickerOpen || filteredVehicles.length === 0) return;

              if (event.key === "ArrowDown") {
                event.preventDefault();
                setHasVehicleKeyboardNavigated(true);
                setActiveVehicleIndex((prev) => (prev + 1) % filteredVehicles.length);
                return;
              }

              if (event.key === "ArrowUp") {
                event.preventDefault();
                setHasVehicleKeyboardNavigated(true);
                setActiveVehicleIndex((prev) => {
                  if (prev <= 0) return filteredVehicles.length - 1;
                  return prev - 1;
                });
                return;
              }

              if (event.key === "Home") {
                event.preventDefault();
                setHasVehicleKeyboardNavigated(true);
                setActiveVehicleIndex(0);
                return;
              }

              if (event.key === "End") {
                event.preventDefault();
                setHasVehicleKeyboardNavigated(true);
                setActiveVehicleIndex(filteredVehicles.length - 1);
                return;
              }

              if (event.key === "Escape") {
                event.preventDefault();
                setVehiclePickerOpen(false);
                setHasVehicleKeyboardNavigated(false);
                return;
              }

              const shouldSelectWithSpace = event.key === " " && hasVehicleKeyboardNavigated;
              if (event.key === "Enter" || shouldSelectWithSpace) {
                event.preventDefault();
                selectActiveVehicle();
              }
            }}
            disabled={!selectedCustomer || vehiclesFetching}
            placeholder={
              selectedCustomer
                ? showVehicleSearch
                  ? t("vehicleSearchPlaceholder")
                  : t("vehiclePlaceholder")
                : t("vehicleNeedCustomer")
            }
            aria-invalid={shouldShowRequiredErrors && errors.vehicleId ? "true" : "false"}
            aria-describedby={shouldShowRequiredErrors && errors.vehicleId ? vehicleErrorId : undefined}
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-teal-700 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-teal-400"
          />
        )}
        {!selectedVehicle && selectedCustomer && vehiclePickerOpen && filteredVehicles.length > 0 ? (
          <ul
            className="mt-1 max-h-48 overflow-auto rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900"
            role="listbox"
            aria-label={t("vehicleLabel")}
          >
            {filteredVehicles.map((vehicle, index) => {
              const vehicleLabel = getVehiclePrimaryLabel(vehicle);
              const secondaryDetails = getVehicleSecondaryDetails(vehicle);
              const tertiaryDetails = getVehicleTertiaryDetails(vehicle);
              const isActive = index === effectiveActiveVehicleIndex;

              return (
                <li key={vehicle._id} role="none">
                  <button
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onMouseEnter={() => setActiveVehicleIndex(index)}
                    onFocus={() => setActiveVehicleIndex(index)}
                    onClick={() => {
                      setValue("vehicleId", vehicle._id, {
                        shouldValidate: shouldShowRequiredErrors,
                        shouldDirty: true,
                      });
                      setVehiclePickerOpen(false);
                      setVehicleSearch("");
                    }}
                    className={`flex w-full flex-col gap-0.5 px-3 py-2 text-left text-sm transition-colors ${
                      isActive
                        ? "bg-teal-700 text-white dark:bg-teal-500"
                        : "hover:bg-slate-50 dark:hover:bg-gray-800"
                    }`}
                  >
                    <span
                      className={`font-medium ${
                        isActive ? "text-white" : "text-gray-900 dark:text-gray-100"
                      }`}
                    >
                      {vehicleLabel}
                    </span>
                    {secondaryDetails ? (
                      <span className={`text-xs ${isActive ? "text-teal-50" : "text-gray-500 dark:text-gray-400"}`}>
                        {secondaryDetails}
                      </span>
                    ) : null}
                    {tertiaryDetails ? (
                      <span className={`text-xs ${isActive ? "text-teal-100" : "text-gray-500 dark:text-gray-400"}`}>
                        {tertiaryDetails}
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
        {!selectedVehicle && selectedCustomer && vehiclePickerOpen && filteredVehicles.length === 0 && !vehiclesFetching ? (
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {requestVehicleHint
                ? t("vehicleNoResultsWithHint", { vehicle: requestVehicleHint })
                : t("vehicleNoResults")}
            </p>
            <button
              type="button"
              onClick={onOpenCreateVehicle}
              className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-100 dark:border-teal-800 dark:bg-teal-900/40 dark:text-teal-300 dark:hover:bg-teal-900/60"
            >
              {t("createVehicleFromRequestAction")}
            </button>
          </div>
        ) : null}
        {vehiclesError ? (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">{t("vehicleLoadError")}</p>
        ) : null}
        {shouldShowRequiredErrors && errors.vehicleId ? (
          <p id={vehicleErrorId} className="mt-1 text-xs text-red-600 dark:text-red-400">
            {t("vehicleRequired")}
          </p>
        ) : null}
      </div>

      <div className="md:col-span-2 grid grid-cols-1 gap-3 md:grid-cols-3">
        <div>
          <label htmlFor="appt-date" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
            {t("dateLabel")}
          </label>
          <input
            id="appt-date"
            type="date"
            {...register("date")}
            {...AUTOFILL_IGNORE_ATTRS}
            aria-invalid={shouldShowRequiredErrors && errors.date ? "true" : "false"}
            aria-describedby={shouldShowRequiredErrors && errors.date ? dateErrorId : undefined}
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-teal-400"
          />
          {shouldShowRequiredErrors && errors.date ? (
            <p id={dateErrorId} className="mt-1 text-xs text-red-600 dark:text-red-400">
              {t("fieldInvalid")}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor="appt-start" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
            {t("startLabel")}
          </label>
          <input
            id="appt-start"
            type="time"
            {...register("startTime")}
            {...AUTOFILL_IGNORE_ATTRS}
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-teal-400"
          />
        </div>
        <div>
          <label htmlFor="appt-end" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
            {t("endLabel")}
          </label>
          <input
            id="appt-end"
            type="time"
            {...register("endTime")}
            {...AUTOFILL_IGNORE_ATTRS}
            aria-invalid={errors.endTime ? "true" : "false"}
            aria-describedby={errors.endTime?.message === "endAfterStart" ? endTimeErrorId : undefined}
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-teal-400"
          />
          {errors.endTime?.message === "endAfterStart" ? (
            <p id={endTimeErrorId} className="mt-1 text-xs text-red-600 dark:text-red-400">
              {t("endAfterStart")}
            </p>
          ) : null}
        </div>
      </div>

      <div>
        <label htmlFor="appt-tech" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
          {t("techLabel")}
        </label>
        <select
          id="appt-tech"
          {...register("techId")}
          {...AUTOFILL_IGNORE_ATTRS}
          aria-invalid={shouldShowRequiredErrors && errors.techId ? "true" : "false"}
          aria-describedby={shouldShowRequiredErrors && errors.techId ? techErrorId : undefined}
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-teal-400"
        >
          <option value="">{t("techPlaceholder")}</option>
          {techs.map((tech) => (
            <option key={tech._id} value={tech._id}>
              {[tech.firstName, tech.lastName].filter(Boolean).join(" ")}
            </option>
          ))}
        </select>
        {shouldShowRequiredErrors && errors.techId ? (
          <p id={techErrorId} className="mt-1 text-xs text-red-600 dark:text-red-400">
            {t("techRequired")}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="appt-title" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
          {t("titleLabel")}
        </label>
        <input
          id="appt-title"
          type="text"
          {...register("title")}
          {...AUTOFILL_IGNORE_ATTRS}
          aria-invalid={shouldShowRequiredErrors && errors.title ? "true" : "false"}
          aria-describedby={shouldShowRequiredErrors && errors.title ? titleErrorId : undefined}
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-teal-400"
        />
        {shouldShowRequiredErrors && errors.title ? (
          <p id={titleErrorId} className="mt-1 text-xs text-red-600 dark:text-red-400">
            {t("titleRequired")}
          </p>
        ) : null}
      </div>

      <div className="md:col-span-2">
        <div className="mb-2 flex items-center justify-between gap-3">
          <span className="block text-xs font-medium text-gray-700 dark:text-gray-300">
            {t("concernsLabel")}
          </span>
        </div>

        <div className="space-y-2">
          {concernsFieldArray.fields.map((field, index) => (
            <div
              key={field.id}
              className="rounded-lg border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-900"
            >
              <div className="mb-1 flex items-center justify-between gap-3">
                <label
                  htmlFor={`appt-concern-${field.id}`}
                  className="text-xs font-medium text-gray-700 dark:text-gray-300"
                >
                  {t("concernItemLabel", { count: index + 1 })}
                </label>
                {concernsFieldArray.fields.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => concernsFieldArray.remove(index)}
                    className="text-xs font-semibold text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400"
                  >
                    {t("removeConcern")}
                  </button>
                ) : null}
              </div>
              <textarea
                id={`appt-concern-${field.id}`}
                {...register(`concerns.${index}.notes` as const)}
                rows={2}
                {...AUTOFILL_IGNORE_ATTRS}
                className="w-full resize-none rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-teal-400"
              />
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-center px-1">
          <button
            type="button"
            onClick={() => concernsFieldArray.append({ notes: "" })}
            className="min-h-7 w-full max-w-48 rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-center text-sm font-semibold text-gray-700 shadow-sm transition-colors hover:border-gray-400 hover:bg-gray-100 active:bg-gray-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:border-gray-500 dark:hover:bg-gray-700 dark:active:bg-gray-700/80"
          >
            {t("addConcern")}
          </button>
        </div>
      </div>

      <div className="md:col-span-2">
        <label htmlFor="appt-notes" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
          {t("notesLabel")}
        </label>
        <textarea
          id="appt-notes"
          {...register("notes")}
          rows={3}
          {...AUTOFILL_IGNORE_ATTRS}
          className="w-full resize-none rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-teal-400"
        />
      </div>

    </div>
  );
}

function getVehiclePrimaryLabel(vehicle: CustomerVehicleDetail): string {
  const yearMakeModel = [vehicle.year, vehicle.make, vehicle.model].filter(Boolean).join(" ").trim();
  if (yearMakeModel.length > 0) return yearMakeModel;

  return (vehicle.vehicleName ?? vehicle.name ?? vehicle._id).trim();
}

function getVehicleSecondaryDetails(vehicle: CustomerVehicleDetail): string {
  const primaryLabel = getVehiclePrimaryLabel(vehicle).toLowerCase();
  const vehicleName = (vehicle.vehicleName ?? vehicle.name ?? "").trim();
  const normalizedVehicleName = vehicleName.toLowerCase();
  const showVehicleName =
    vehicleName.length > 0 &&
    normalizedVehicleName !== primaryLabel &&
    !primaryLabel.includes(normalizedVehicleName);

  const parts = [
    showVehicleName ? vehicleName : undefined,
    vehicle.licensePlateNo ? `Plate ${vehicle.licensePlateNo}` : undefined,
  ]
    .filter(Boolean)
    .map((value) => String(value).trim())
    .filter((value) => value.length > 0);

  return parts.join(" · ");
}

function getVehicleTertiaryDetails(vehicle: CustomerVehicleDetail): string {
  const lastVisit = getVehicleLastVisit(vehicle);
  const latestMileage = getVehicleLatestMileage(vehicle);
  const parts = [lastVisit ? `Last visit ${lastVisit}` : undefined, latestMileage]
    .filter(Boolean)
    .map((value) => String(value).trim());

  return parts.join(" · ");
}

function getVehicleLastVisit(vehicle: CustomerVehicleDetail): string | null {
  const candidate = [
    vehicle.updatedAt,
    readVehicleString(vehicle, "lastVisitAt"),
    readVehicleString(vehicle, "lastVisitDate"),
    readVehicleString(vehicle, "lastServiceDate"),
    readVehicleString(vehicle, "lastROCreateDate"),
  ].find((value) => typeof value === "string" && value.trim().length > 0);

  if (!candidate) return null;
  const date = new Date(candidate);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(date);
}

function getVehicleLatestMileage(vehicle: CustomerVehicleDetail): string | null {
  const odometerReading = pickLatestOdometerReading(vehicle.ODM);
  const rawMileage =
    odometerReading?.reading ??
    readVehicleNumber(vehicle, "mileage") ??
    readVehicleNumber(vehicle, "currentMileage") ??
    readVehicleNumber(vehicle, "odometer");

  if (typeof rawMileage !== "number" || Number.isNaN(rawMileage)) return null;
  return `${Math.round(rawMileage).toLocaleString()} mi`;
}

function pickLatestOdometerReading(readings: VehicleOdometerReading[] | undefined): VehicleOdometerReading | null {
  if (!Array.isArray(readings) || readings.length === 0) return null;
  const firstReading = readings.at(0);
  if (!firstReading) return null;

  return readings.reduce<VehicleOdometerReading>((latest, current) => {
    const latestDate = latest.readingDate ? new Date(latest.readingDate).getTime() : 0;
    const currentDate = current.readingDate ? new Date(current.readingDate).getTime() : 0;
    return currentDate > latestDate ? current : latest;
  }, firstReading);
}

function readVehicleString(vehicle: CustomerVehicleDetail, key: string): string | null {
  const value = vehicle[key];
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

function readVehicleNumber(vehicle: CustomerVehicleDetail, key: string): number | null {
  const value = vehicle[key];
  return typeof value === "number" ? value : null;
}
