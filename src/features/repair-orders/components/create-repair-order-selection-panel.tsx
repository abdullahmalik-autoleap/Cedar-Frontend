"use client"; // Client: manages customer-dismissed state; renders vehicle cards automatically on customer pick

import { useState } from "react";
import { Car, Plus, Search, UserPlus } from "lucide-react";

import type { Customer, CustomerVehicleDetail } from "../lib/mock-types";
import { HoverCopyValue } from "@/shared/components/ui/hover-copy-value";

// ── Types ────────────────────────────────────────────

interface CreateRepairOrderSelectionPanelProps {
  customerSearch: string;
  onCustomerSearchChange: (q: string) => void;
  customerSearchEnabled: boolean;
  customers: Customer[];
  customersFetching: boolean;
  onPickCustomer: (c: Customer) => void;
  onCreateCustomer: () => void;
  selectedCustomer: Customer | null;
  vehicles: CustomerVehicleDetail[];
  vehiclesFetching: boolean;
  vehiclesError: boolean;
  onPickVehicle: (v: CustomerVehicleDetail) => void;
  selectedVehicleId: string | null;
  disableVehiclePick: boolean;
  onCreateVehicle: () => void;
  disableCustomerSearch?: boolean;
  labels: {
    heading: string;
    subheading: string;
    customerLabel: string;
    customerPlaceholder: string;
    customerSearchHint: string;
    customerSearching: string;
    customerNoResults: string;
    customerResultsLabel: string;
    createCustomerCta: string;
    vehicleHeading: string;
    vehicleSubheading: string;
    vehicleLoading: string;
    vehicleEmpty: string;
    vehicleLoadError: string;
    createVehicleCta: string;
  };
}

// ── Helpers ──────────────────────────────────────────

function buildVehicleSummary(v: CustomerVehicleDetail): string {
  return [v.year != null ? String(v.year) : "", v.make, v.model]
    .filter(Boolean)
    .join(" ");
}

// ── Component ────────────────────────────────────────

// File exceeds 200 lines because it manages the two-step customer→vehicle
// selection flow inline; splitting would require threading many shared states.

export function CreateRepairOrderSelectionPanel({
  customerSearch,
  onCustomerSearchChange,
  customerSearchEnabled,
  customers,
  customersFetching,
  onPickCustomer,
  onCreateCustomer,
  selectedCustomer,
  vehicles,
  vehiclesFetching,
  vehiclesError,
  onPickVehicle,
  selectedVehicleId,
  disableVehiclePick,
  onCreateVehicle,
  disableCustomerSearch = false,
  labels,
}: CreateRepairOrderSelectionPanelProps) {
  const [customerDismissed, setCustomerDismissed] = useState(selectedCustomer != null);

  const showResults =
    customerSearchEnabled && !customerDismissed && customerSearch.trim().length > 0;
  const showSearchHint =
    !customerDismissed &&
    customerSearch.trim().length > 0 &&
    customerSearch.trim().length < 2;

  function handlePickCustomerInternal(customer: Customer) {
    onPickCustomer(customer);
    onCustomerSearchChange(customer.fullName ?? "");
    setCustomerDismissed(true);
  }

  function handleCustomerInputFocus() {
    if (selectedCustomer) setCustomerDismissed(false);
  }

  function handleCustomerInputChange(q: string) {
    setCustomerDismissed(false);
    onCustomerSearchChange(q);
  }

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-start px-4 pt-10 pb-16">
      <div className="w-full max-w-xl">

        {/* Page heading */}
        <div className="mb-8 text-center">
          <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {labels.heading}
          </h2>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            {labels.subheading}
          </p>
        </div>

        {/* ── Step 1: Customer ─────────────────────────────── */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#243044] dark:bg-[#111827]">
          <div className="border-b border-slate-100 px-5 py-3 dark:border-[#1A2234]">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {labels.customerLabel}
            </span>
          </div>

          <div className="p-5">
            {/* Search input */}
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                strokeWidth={1.5}
                aria-hidden
              />
              <input
                id="ro-selection-customer-search"
                type="search"
                value={customerSearch}
                onChange={(e) => handleCustomerInputChange(e.target.value)}
                onFocus={handleCustomerInputFocus}
                // eslint-disable-next-line jsx-a11y/no-autofocus
                autoFocus
                autoComplete="off"
                disabled={disableCustomerSearch}
                placeholder={labels.customerPlaceholder}
                aria-label={labels.customerLabel}
                className="h-12 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#243044] dark:bg-[#2D3B52] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-600 dark:focus:ring-teal-600"
              />
            </div>

            {/* Type-ahead hint */}
            {showSearchHint ? (
              <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
                {labels.customerSearchHint}
              </p>
            ) : null}

            {/* Results list */}
            {showResults ? (
              <div className="mt-3">
                {customersFetching ? (
                  <p className="py-2 text-sm text-slate-400 dark:text-slate-500">
                    {labels.customerSearching}
                  </p>
                ) : customers.length > 0 ? (
                  <ul
                    className="max-h-48 overflow-auto rounded-lg border border-slate-100 dark:border-[#1A2234]"
                    role="listbox"
                    aria-label={labels.customerResultsLabel}
                  >
                    {customers.map((c) => (
                      <li key={c._id} role="none">
                        <button
                          type="button"
                          role="option"
                          aria-selected={selectedCustomer?._id === c._id}
                          onClick={() => handlePickCustomerInternal(c)}
                          disabled={disableCustomerSearch}
                          className="flex w-full flex-col gap-0.5 px-4 py-2.5 text-left text-sm transition-colors hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-teal-950/40"
                        >
                          <span className="font-medium text-slate-900 dark:text-slate-100">
                            {c.fullName}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {[c.phone, c.email].filter(Boolean).join(" · ")}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="py-2 text-sm text-slate-400 dark:text-slate-500">
                    {labels.customerNoResults}
                  </p>
                )}
              </div>
            ) : null}

            {/* New Customer CTA — always visible */}
            <div
              className={
                showResults && customers.length > 0
                  ? "mt-3 border-t border-slate-100 pt-3 dark:border-[#1A2234]"
                  : "mt-4"
              }
            >
              <button
                type="button"
                onClick={onCreateCustomer}
                disabled={disableCustomerSearch}
                className="flex w-full items-center gap-2 rounded-lg border border-dashed border-slate-200 px-4 py-2.5 text-sm font-semibold text-teal-700 transition-colors hover:border-teal-300 hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#243044] dark:text-teal-400 dark:hover:border-teal-700 dark:hover:bg-teal-950/30"
              >
                <UserPlus className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden />
                {labels.createCustomerCta}
              </button>
            </div>
          </div>
        </div>

        {/* ── Step 2: Vehicles (auto-renders on customer pick) ── */}
        {selectedCustomer ? (
          <div className="mt-4 rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#243044] dark:bg-[#111827]">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3 dark:border-[#1A2234]">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {labels.vehicleHeading}
              </span>
              {!vehiclesFetching && !vehiclesError && vehicles.length > 0 ? (
                <span className="text-xs text-slate-400 dark:text-slate-500">
                  {labels.vehicleSubheading}
                </span>
              ) : null}
            </div>

            <div className="p-5">
              {vehiclesFetching ? (
                <div className="flex items-center gap-2.5 py-3 text-sm text-slate-400 dark:text-slate-500">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-teal-700 dark:border-[#243044] dark:border-t-teal-500" />
                  {labels.vehicleLoading}
                </div>
              ) : vehiclesError ? (
                <p className="py-3 text-sm text-red-600 dark:text-red-400">
                  {labels.vehicleLoadError}
                </p>
              ) : vehicles.length === 0 ? (
                <p className="py-3 text-sm text-slate-400 dark:text-slate-500">
                  {labels.vehicleEmpty}
                </p>
              ) : (
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="list">
                  {vehicles.map((v) => {
                    const summary = buildVehicleSummary(v);
                    const vehicleLabel = v.vehicleName ?? v.name ?? v._id;
                    const isSelected = selectedVehicleId === v._id;
                    return (
                      <li key={v._id}>
                        <button
                          type="button"
                          onClick={() => onPickVehicle(v)}
                          disabled={disableVehiclePick}
                          className={`group w-full rounded-lg border px-4 py-3 text-left text-sm transition-colors disabled:opacity-50 ${
                            isSelected
                              ? "border-teal-600 bg-teal-50 dark:border-teal-500 dark:bg-teal-950/40"
                              : "border-slate-200 bg-white hover:border-teal-300 hover:bg-teal-50/60 dark:border-[#243044] dark:bg-[#111827] dark:hover:border-teal-700 dark:hover:bg-teal-950/20"
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <Car
                              className={`mt-0.5 h-4 w-4 shrink-0 transition-colors ${
                                isSelected
                                  ? "text-teal-700 dark:text-teal-400"
                                  : "text-slate-400 group-hover:text-teal-600 dark:text-slate-500"
                              }`}
                              strokeWidth={1.5}
                              aria-hidden
                            />
                            <div className="min-w-0">
                              <p
                                className={`font-medium ${
                                  isSelected
                                    ? "text-teal-900 dark:text-teal-100"
                                    : "text-slate-900 dark:text-slate-100"
                                }`}
                              >
                                {vehicleLabel}
                              </p>
                              {summary ? (
                                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                  {summary}
                                </p>
                              ) : null}
                              {v.licensePlateNo ? (
                                <span className="mt-1 inline-flex rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-600 dark:bg-[#1A2234] dark:text-slate-300">
                                  <HoverCopyValue
                                    value={v.licensePlateNo}
                                    triggerMode="span"
                                    buttonClassName="h-4 w-4"
                                  />
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}

              {/* Add Vehicle CTA */}
              <div
                className={
                  vehicles.length > 0
                    ? "mt-3 border-t border-slate-100 pt-3 dark:border-[#1A2234]"
                    : "mt-2"
                }
              >
                <button
                  type="button"
                  onClick={onCreateVehicle}
                  disabled={disableVehiclePick}
                  className="flex w-full items-center gap-2 rounded-lg border border-dashed border-slate-200 px-4 py-2.5 text-sm font-semibold text-teal-700 transition-colors hover:border-teal-300 hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#243044] dark:text-teal-400 dark:hover:border-teal-700 dark:hover:bg-teal-950/30"
                >
                  <Plus className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden />
                  {labels.createVehicleCta}
                </button>
              </div>
            </div>
          </div>
        ) : null}

      </div>
    </div>
  );
}
