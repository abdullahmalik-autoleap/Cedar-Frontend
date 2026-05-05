"use client"; // Client: controlled search input + dropdown state

import { useEffect, useMemo, useRef, useState } from "react";

import type { CatalogSupplierRow } from "@/features/catalog/lib/catalog-api-types";

// ── Types ────────────────────────────────────────────

interface SupplierReferenceInputProps {
  companyId: string | null;
  shopId: string | null;
  value: CatalogSupplierRow | null;
  onChange: (supplier: CatalogSupplierRow | null) => void;
  disabled?: boolean;
  placeholder?: string;
  hasError?: boolean;
}

const inputBase =
  "w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#2D3B52] dark:text-slate-200";

// ── Component ────────────────────────────────────────

export function SupplierReferenceInput({
  companyId,
  shopId,
  value,
  onChange,
  disabled = false,
  placeholder = "Search internal supplier…",
  hasError = false,
}: SupplierReferenceInputProps) {
  const [inputValue, setInputValue] = useState(value?.name ?? "");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const queryResult = { data: undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };
  const suppliers: CatalogSupplierRow[] = (queryResult.data as CatalogSupplierRow[] | undefined) ?? [];
  const isLoading = queryResult.isLoading;

  // Keep input text in sync when value changes from outside
  useEffect(() => {
    setInputValue(value?.name ?? "");
  }, [value]);

  const filtered = useMemo(() => {
    const q = inputValue.trim().toLowerCase();
    if (!q) return suppliers.slice(0, 50);
    return suppliers
      .filter((s) => (s.name ?? "").toLowerCase().includes(q))
      .slice(0, 50);
  }, [suppliers, inputValue]);

  // Close dropdown when clicking outside
  useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        // Restore the display name of the selected value on blur-away
        setInputValue(value?.name ?? "");
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open, value]);

  function handleSelect(supplier: CatalogSupplierRow) {
    onChange(supplier);
    setInputValue(supplier.name ?? "");
    setOpen(false);
  }

  function handleClear() {
    onChange(null);
    setInputValue("");
    setOpen(false);
  }

  const borderClass = hasError
    ? "border-red-500 focus:border-red-500"
    : "border-slate-200 focus:border-teal-600 dark:border-[#243044]";

  return (
    <div ref={containerRef} className="relative">
      <input
        type="text"
        value={inputValue}
        disabled={disabled}
        placeholder={isLoading ? "Loading…" : placeholder}
        className={`${inputBase} ${borderClass} pr-8`}
        onChange={(e) => {
          setInputValue(e.target.value);
          setOpen(true);
          if (e.target.value === "") onChange(null);
        }}
        onFocus={() => setOpen(true)}
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-haspopup="listbox"
      />

      {value && !disabled && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear selection"
          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
        >
          ×
        </button>
      )}

      {open && filtered.length > 0 && (
        <ul
          role="listbox"
          className="absolute left-0 top-full z-50 mt-1 max-h-52 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-xl dark:border-[#243044] dark:bg-[#111827]"
        >
          {filtered.map((supplier) => (
            <li key={supplier._id}>
              <button
                type="button"
                role="option"
                aria-selected={supplier._id === value?._id}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelect(supplier);
                }}
                className={[
                  "flex w-full flex-col px-3 py-2 text-left text-sm hover:bg-slate-50 dark:hover:bg-[#1A2234]",
                  supplier._id === value?._id
                    ? "bg-teal-50 font-medium text-teal-700 dark:bg-teal-950/40 dark:text-teal-300"
                    : "text-slate-800 dark:text-slate-200",
                ].join(" ")}
              >
                <span>{supplier.name}</span>
                {supplier.accountNumber && (
                  <span className="text-xs text-slate-400">#{supplier.accountNumber}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      {open && !isLoading && filtered.length === 0 && inputValue.trim() !== "" && (
        <div className="absolute left-0 top-full z-50 mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-400 shadow-xl dark:border-[#243044] dark:bg-[#111827]">
          No suppliers found
        </div>
      )}
    </div>
  );
}
