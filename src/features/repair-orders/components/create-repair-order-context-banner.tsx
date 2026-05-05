"use client"; // Client: manages combobox open/close state, refs, and focus effects

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronDown, X } from "lucide-react";

import type { Customer, CustomerVehicleDetail } from "../lib/mock-types";
import { HoverCopyValue } from "@/shared/components/ui/hover-copy-value";

interface CreateRepairOrderContextBannerProps {
  backHref: string;
  /** When true the customer/vehicle inputs are hidden; only nav + metadata render. */
  isSelectionMode?: boolean;
  customerSearch: string;
  onCustomerSearchChange: (value: string) => void;
  customerSearchEnabled: boolean;
  disableCustomerSearch: boolean;
  customers: Customer[];
  selectedCustomer: Customer | null;
  onPickCustomer: (customer: Customer) => void;
  onCreateCustomer: () => void;
  onCreateVehicle: () => void;
  vehicles: CustomerVehicleDetail[];
  vehiclesFetching: boolean;
  vehiclesError: boolean;
  selectedVehicleId: string | null;
  onPickVehicle: (vehicle: CustomerVehicleDetail) => void;
  disableVehiclePick: boolean;
  roNumber: string | null;
  workflowName: string | null;
  labels: {
    title: string;
    closeLabel: string;
    customerLabel: string;
    customerPlaceholder: string;
    customerSearchHint: string;
    customerSearching: string;
    customerNoResults: string;
    customerResultsLabel: string;
    customerCreateCta: string;
    selectedCustomerPrefix: string;
    vehicleSectionTitle: string;
    vehicleNeedCustomer: string;
    vehicleLoading: string;
    vehicleEmpty: string;
    vehicleLoadError: string;
    vehiclePickHint: string;
    vehicleCreateCta: string;
    roLabel: string;
    statusHeading: string;
  };
}

function buildVehicleOptionLabel(vehicle: CustomerVehicleDetail): string {
  const title = (vehicle.vehicleName ?? vehicle.name ?? vehicle._id).trim();
  const ymm = [vehicle.year != null ? String(vehicle.year) : "", vehicle.make, vehicle.model]
    .filter(Boolean)
    .join(" ")
    .trim();

  if (!ymm) return title;
  if (title.toLowerCase() === ymm.toLowerCase()) return title;
  if (title.toLowerCase().includes(ymm.toLowerCase())) return title;
  return `${title} — ${ymm}`;
}

function getVehiclePlate(vehicle: CustomerVehicleDetail): string | null {
  const plate = vehicle.licensePlateNo?.trim();
  return plate && plate.length > 0 ? plate.toUpperCase() : null;
}

function resolveVehiclePlaceholder(
  selectedCustomer: Customer | null,
  vehiclesFetching: boolean,
  vehiclesError: boolean,
  vehicleCount: number,
  labels: Pick<
    CreateRepairOrderContextBannerProps["labels"],
    "vehicleNeedCustomer" | "vehicleLoading" | "vehicleLoadError" | "vehicleEmpty" | "vehiclePickHint"
  >,
): string {
  if (!selectedCustomer) return labels.vehicleNeedCustomer;
  if (vehiclesFetching) return labels.vehicleLoading;
  if (vehiclesError) return labels.vehicleLoadError;
  if (vehicleCount === 0) return labels.vehicleEmpty;
  return labels.vehiclePickHint;
}

// File exceeds ~200 lines because the two inline comboboxes (customer + vehicle)
// share layout context and refs that would be awkward to split.

export const CreateRepairOrderContextBanner = ({
  backHref,
  isSelectionMode = false,
  customerSearch,
  onCustomerSearchChange,
  customerSearchEnabled,
  disableCustomerSearch,
  customers,
  selectedCustomer,
  onPickCustomer,
  onCreateCustomer,
  onCreateVehicle,
  vehicles,
  vehiclesFetching,
  vehiclesError,
  selectedVehicleId,
  onPickVehicle,
  disableVehiclePick,
  roNumber,
  workflowName,
  labels,
}: CreateRepairOrderContextBannerProps) => {
  const customerInputRef = useRef<HTMLInputElement>(null);
  const vehicleInputRef = useRef<HTMLInputElement>(null);
  const vehicleContainerRef = useRef<HTMLDivElement>(null);
  const pendingVehicleFocus = useRef(false);

  const [customerDismissed, setCustomerDismissed] = useState(selectedCustomer != null);
  const [vehicleOpen, setVehicleOpen] = useState(false);
  const [vehicleFilter, setVehicleFilter] = useState("");

  const vehicleDisabled = disableVehiclePick || !selectedCustomer || vehiclesError;

  const vehiclePlaceholder = resolveVehiclePlaceholder(
    selectedCustomer,
    vehiclesFetching,
    vehiclesError,
    vehicles.length,
    labels,
  );

  const selectedVehicleLabel = useMemo(() => {
    if (!selectedVehicleId) return "";
    const match = vehicles.find((v) => v._id === selectedVehicleId);
    return match ? buildVehicleOptionLabel(match) : "";
  }, [selectedVehicleId, vehicles]);

  const filteredVehicles = useMemo(() => {
    const q = vehicleFilter.trim().toLowerCase();
    if (!q || vehicleFilter === selectedVehicleLabel) return vehicles;
    return vehicles.filter((v) => {
      const baseLabel = buildVehicleOptionLabel(v).toLowerCase();
      const plate = getVehiclePlate(v)?.toLowerCase() ?? "";
      return baseLabel.includes(q) || plate.includes(q);
    });
  }, [vehicles, vehicleFilter, selectedVehicleLabel]);

  // Sync display text when selection changes externally (e.g. parent resets vehicle)
  useEffect(() => {
    if (!vehicleOpen) {
      setVehicleFilter(selectedVehicleLabel);
    }
  }, [selectedVehicleLabel, vehicleOpen]);

  // Dismiss the customer dropdown when a customer is selected externally
  // (e.g. picked from the canvas selection panel before the banner inputs are shown).
  useEffect(() => {
    if (selectedCustomer) setCustomerDismissed(true);
  }, [selectedCustomer]);

  // Auto-focus vehicle input once vehicles arrive after a customer pick
  useEffect(() => {
    if (pendingVehicleFocus.current && !vehiclesFetching && selectedCustomer) {
      pendingVehicleFocus.current = false;
      vehicleInputRef.current?.focus();
    }
  }, [vehiclesFetching, selectedCustomer]);

  // Close dropdown on clicks outside the vehicle container
  useEffect(() => {
    if (!vehicleOpen) return;
    const handle = (e: MouseEvent) => {
      if (vehicleContainerRef.current && !vehicleContainerRef.current.contains(e.target as Node)) {
        setVehicleOpen(false);
        setVehicleFilter(selectedVehicleLabel);
      }
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [vehicleOpen, selectedVehicleLabel]);


  const handlePickCustomerInternal = useCallback(
    (customer: Customer) => {
      onPickCustomer(customer);
      onCustomerSearchChange(customer.fullName ?? "");
      setCustomerDismissed(true);
      setVehicleFilter("");
      setVehicleOpen(false);
      pendingVehicleFocus.current = true;
    },
    [onPickCustomer, onCustomerSearchChange],
  );

  const handleCreateCustomer = useCallback(() => {
    setCustomerDismissed(true);
    onCreateCustomer();
  }, [onCreateCustomer]);

  const handleVehicleFocus = useCallback(() => {
    if (!vehicleDisabled) {
      setVehicleOpen(true);
      vehicleInputRef.current?.select();
    }
  }, [vehicleDisabled]);

  const handlePickVehicleInternal = useCallback(
    (vehicle: CustomerVehicleDetail) => {
      onPickVehicle(vehicle);
      setVehicleFilter(buildVehicleOptionLabel(vehicle));
      setVehicleOpen(false);
    },
    [onPickVehicle],
  );

  const handleVehicleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Escape") {
        setVehicleOpen(false);
        setVehicleFilter(selectedVehicleLabel);
        vehicleInputRef.current?.blur();
      }
    },
    [selectedVehicleLabel],
  );

  return (
    <header className="relative z-30 shrink-0 border-b border-stone-200/80 bg-white px-4 py-2.5 backdrop-blur-md md:px-6 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto flex w-full max-w-[90rem] flex-wrap items-center gap-x-4 gap-y-2.5 lg:flex-nowrap">

        {/* ── Left: navigation + title ─────────────────────────── */}
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href={backHref}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            aria-label={labels.closeLabel}
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2} aria-hidden />
          </Link>
          <h1 className="text-sm font-semibold tracking-tight text-stone-800 dark:text-zinc-100">
            {labels.title}
          </h1>
        </div>

        {!isSelectionMode ? (
          <div className="hidden h-5 w-px bg-stone-200 lg:block dark:bg-zinc-700" aria-hidden />
        ) : null}

        {/* ── Center: customer + vehicle inputs (hidden during canvas-driven selection) ── */}
        <div className={`order-last min-w-0 flex-1 items-center gap-3 lg:order-none lg:w-auto ${isSelectionMode ? "hidden" : "flex w-full"}`}>

          {/* Customer search */}
          <div className="relative min-w-0 flex-1 max-w-md">
            <label htmlFor="ro-context-customer-search" className="sr-only">
              {labels.customerLabel}
            </label>
            <input
              ref={customerInputRef}
              id="ro-context-customer-search"
              type="search"
              value={customerSearch}
              onChange={(event) => {
                setCustomerDismissed(false);
                onCustomerSearchChange(event.target.value);
              }}
              onFocus={() => {
                if (selectedCustomer) customerInputRef.current?.select();
              }}
              autoComplete="off"
              disabled={disableCustomerSearch}
              placeholder={labels.customerPlaceholder}
              className="h-10 w-full rounded-lg border border-stone-200 bg-stone-50/60 px-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-teal-500 dark:focus:ring-teal-500"
            />
            {customerSearchEnabled && !customerDismissed && customerSearch.trim().length > 0 ? (
              <div className="absolute inset-x-0 top-[calc(100%+4px)] z-20 overflow-hidden rounded-lg border border-stone-200 bg-white shadow-lg dark:border-zinc-700 dark:bg-zinc-950">
                <ul
                  className="max-h-52 overflow-auto"
                  role="listbox"
                  aria-label={labels.customerResultsLabel}
                >
                  {customers.length > 0 ? (
                    customers.map((customer) => (
                      <li key={customer._id} role="none">
                        <button
                          type="button"
                          role="option"
                          aria-selected={selectedCustomer?._id === customer._id}
                          onClick={() => handlePickCustomerInternal(customer)}
                          disabled={disableCustomerSearch}
                          className="flex w-full flex-col gap-0.5 px-3 py-2 text-left text-sm transition-colors hover:bg-teal-50/80 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-teal-950/40"
                        >
                          <span className="font-medium text-stone-900 dark:text-zinc-50">{customer.fullName}</span>
                          <span className="text-xs text-stone-500 dark:text-zinc-400">
                            {[customer.phone, customer.email].filter(Boolean).join(" · ")}
                          </span>
                        </button>
                      </li>
                    ))
                  ) : (
                    <li className="px-3 py-2 text-sm text-stone-500 dark:text-zinc-400">
                      {labels.customerNoResults}
                    </li>
                  )}
                </ul>
                <div className="border-t border-stone-200 bg-white px-2 py-2 dark:border-zinc-700 dark:bg-zinc-950">
                  <button
                    type="button"
                    onClick={handleCreateCustomer}
                    className="w-full rounded-md px-2 py-2 text-left text-sm font-semibold text-teal-700 transition-colors hover:bg-teal-50/80 dark:text-teal-400 dark:hover:bg-teal-950/40"
                  >
                    {labels.customerCreateCta}
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          {/* Vehicle searchable combobox */}
          <div ref={vehicleContainerRef} className="relative min-w-0 flex-1 max-w-sm">
            <label htmlFor="ro-context-vehicle" className="sr-only">
              {labels.vehicleSectionTitle}
            </label>
            <div className="relative">
              <input
                ref={vehicleInputRef}
                id="ro-context-vehicle"
                type="text"
                role="combobox"
                aria-expanded={vehicleOpen}
                aria-autocomplete="list"
                aria-controls="ro-vehicle-listbox"
                value={vehicleFilter}
                onChange={(e) => {
                  setVehicleFilter(e.target.value);
                  if (!vehicleOpen) setVehicleOpen(true);
                }}
                onFocus={handleVehicleFocus}
                onKeyDown={handleVehicleKeyDown}
                autoComplete="off"
                disabled={vehicleDisabled}
                placeholder={vehiclePlaceholder}
                className="h-10 w-full rounded-lg border border-stone-200 bg-stone-50/60 px-3 pr-8 text-sm text-stone-900 placeholder:text-stone-400 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-teal-500 dark:focus:ring-teal-500"
              />
              <ChevronDown
                className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400 dark:text-zinc-500"
                aria-hidden
              />
            </div>

            {vehicleOpen ? (
              <ul
                id="ro-vehicle-listbox"
                role="listbox"
                aria-label={labels.vehicleSectionTitle}
                className="absolute inset-x-0 top-[calc(100%+4px)] z-20 max-h-60 overflow-auto rounded-lg border border-stone-200 bg-white shadow-lg dark:border-zinc-700 dark:bg-zinc-950"
              >
                {vehiclesFetching ? (
                  <li className="px-3 py-2.5 text-sm text-stone-400 dark:text-zinc-500">
                    {labels.vehicleLoading}
                  </li>
                ) : vehiclesError ? (
                  <li className="px-3 py-2.5 text-sm text-red-500 dark:text-red-400">
                    {labels.vehicleLoadError}
                  </li>
                ) : filteredVehicles.length === 0 ? (
                  <li className="px-3 py-2.5 text-sm text-stone-400 dark:text-zinc-500">
                    {vehicles.length === 0 ? labels.vehicleEmpty : labels.customerNoResults}
                  </li>
                ) : (
                  filteredVehicles.map((vehicle) => (
                    <li key={vehicle._id} role="none">
                      <button
                        type="button"
                        role="option"
                        aria-selected={selectedVehicleId === vehicle._id}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handlePickVehicleInternal(vehicle)}
                        className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm transition-colors hover:bg-teal-50/80 dark:hover:bg-teal-950/40"
                      >
                        <span
                          className={
                            selectedVehicleId === vehicle._id
                              ? "font-semibold text-teal-700 dark:text-teal-400"
                              : "text-stone-900 dark:text-zinc-50"
                          }
                        >
                          {buildVehicleOptionLabel(vehicle)}
                        </span>
                        {getVehiclePlate(vehicle) ? (
                          <span className="inline-flex shrink-0 rounded bg-stone-100 px-1.5 py-0.5 font-mono text-[11px] text-stone-600 dark:bg-zinc-800 dark:text-zinc-300">
                            <HoverCopyValue
                              value={getVehiclePlate(vehicle) ?? ""}
                              triggerMode="span"
                              buttonClassName="h-4 w-4"
                            />
                          </span>
                        ) : null}
                      </button>
                    </li>
                  ))
                )}
              </ul>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onCreateVehicle}
            disabled={!selectedCustomer || disableVehiclePick}
            className="h-10 shrink-0 rounded-lg border border-teal-700 px-3 text-sm font-semibold text-teal-700 transition-colors hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-teal-500 dark:text-teal-400 dark:hover:bg-teal-950/40"
          >
            {labels.vehicleCreateCta}
          </button>
        </div>

        {!isSelectionMode ? (
          <div className="hidden h-5 w-px bg-stone-200 lg:block dark:bg-zinc-700" aria-hidden />
        ) : null}

        {/* ── Right: metadata + close ─────────────────────────── */}
        <div className="ml-auto flex shrink-0 items-center gap-4 lg:ml-0">
          <div className="flex items-baseline gap-1.5">
            <span className="text-xs font-medium uppercase tracking-wide text-stone-400 dark:text-zinc-500">
              {labels.roLabel}
            </span>
            <span className="font-mono text-sm font-semibold leading-none text-stone-700 dark:text-zinc-200">
              {roNumber ?? "—"}
            </span>
          </div>

          <span className="text-stone-300 dark:text-zinc-700" aria-hidden>·</span>

          <div className="flex items-baseline gap-1.5">
            <span className="text-xs font-medium uppercase tracking-wide text-stone-400 dark:text-zinc-500">
              {labels.statusHeading}
            </span>
            <span className="text-sm font-medium text-stone-700 dark:text-zinc-200">
              {workflowName ?? "—"}
            </span>
          </div>

          <Link
            href={backHref}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-600 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
            aria-label={labels.closeLabel}
          >
            <X className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
          </Link>
        </div>
      </div>
    </header>
  );
};
