"use client"; // Client: debounced search query + dropdown state

import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";

import type { CityResult } from "@/features/catalog/lib/catalog-api-types";

// ── Types ────────────────────────────────────────────

interface SupplierCityInputProps {
  value: string | null;
  onChange: (city: CityResult) => void;
  disabled?: boolean;
  placeholder?: string;
  id?: string;
  hasError?: boolean;
}

// ── Component ────────────────────────────────────────

export const SupplierCityInput = ({
  value,
  onChange,
  disabled,
  placeholder = "Search city",
  id,
  hasError,
}: SupplierCityInputProps) => {
  const [inputValue, setInputValue] = useState(value ?? "");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [open, setOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync external value changes (e.g. form reset)
  useEffect(() => {
    setInputValue(value ?? "");
  }, [value]);

  // Debounce: only search after 300 ms of idle typing
  useEffect(() => {
    clearTimeout(timerRef.current);
    if (inputValue.trim().length < 2) {
      setDebouncedQuery("");
      return;
    }
    timerRef.current = setTimeout(() => {
      setDebouncedQuery(inputValue.trim());
    }, 300);
    return () => clearTimeout(timerRef.current);
  }, [inputValue]);

  const queryResult = { data: undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };
  const results: CityResult[] = (queryResult.data as CityResult[] | undefined) ?? [];
  const isFetching = queryResult.isFetching;

  // Close on outside click
  useEffect(() => {
    function onPointerDown(e: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const inputClass = [
    "w-full rounded-md border bg-white py-2 pl-8 pr-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#2D3B52] dark:text-slate-200 dark:placeholder-slate-500",
    hasError
      ? "border-red-500 focus:border-red-500 dark:border-red-500"
      : "border-slate-200 focus:border-teal-600 dark:border-[#243044]",
  ].join(" ");

  const showDropdown = open && debouncedQuery.length >= 2;

  return (
    <div ref={containerRef} className="relative">
      <MapPin
        className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
        strokeWidth={1.5}
      />
      <input
        id={id}
        type="text"
        value={inputValue}
        disabled={disabled}
        placeholder={placeholder}
        autoComplete="off"
        aria-label={placeholder}
        aria-autocomplete="list"
        aria-expanded={showDropdown}
        className={inputClass}
        onChange={(e) => {
          setInputValue(e.target.value);
          setOpen(true);
        }}
        onFocus={() => {
          if (debouncedQuery.length >= 2) setOpen(true);
        }}
      />

      {/* Dropdown */}
      {showDropdown && (
        <div className="absolute left-0 top-full z-30 mt-1 max-h-52 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-md dark:border-[#243044] dark:bg-[#111827]">
          {isFetching && (
            <p className="px-3 py-2 text-xs text-slate-400 dark:text-slate-500">Searching…</p>
          )}
          {!isFetching && results.length === 0 && (
            <p className="px-3 py-2 text-xs text-slate-400 dark:text-slate-500">No cities found</p>
          )}
          {results.slice(0, 10).map((city) => (
            <button
              key={city._id}
              type="button"
              className="flex w-full items-start gap-2 px-3 py-2 text-left text-xs transition-colors hover:bg-slate-50 dark:hover:bg-[#1A2234]"
              onPointerDown={(e) => {
                // Use pointerdown so the value is set before the input blur fires
                e.preventDefault();
                setInputValue(city.city);
                setOpen(false);
                onChange(city);
              }}
            >
              <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-teal-600" strokeWidth={1.5} />
              <span>
                <span className="font-medium text-slate-800 dark:text-slate-100">{city.city}</span>
                <span className="ml-1 text-slate-500 dark:text-slate-400">
                  {city.state}, {city.country}
                </span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
