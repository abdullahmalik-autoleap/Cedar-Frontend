"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, X } from "lucide-react";

import { cn } from "@/shared/lib/cn";

import type { TireDetailOption } from "@/features/catalog/lib/tire-detail-options";

interface EditableComboboxProps {
  id: string;
  value: string;
  options: TireDetailOption[];
  placeholder: string;
  disabled?: boolean;
  loading?: boolean;
  loadingLabel?: string;
  emptyLabel: string;
  clearLabel: string;
  onChange: (value: string) => void;
}

export const EditableCombobox = ({
  id,
  value,
  options,
  placeholder,
  disabled = false,
  loading = false,
  loadingLabel,
  emptyLabel,
  clearLabel,
  onChange,
}: EditableComboboxProps) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(value);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  // Capture-phase: parent slideovers can stopPropagation on bubble-phase
  // mousedown, which would otherwise prevent us from ever closing the dropdown.
  useEffect(() => {
    if (!open) return;
    function handleClickOutside(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside, true);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside, true);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const filteredOptions = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return options;
    return options.filter((option) => {
      const haystack = `${option.value} ${option.label} ${option.description ?? ""}`.toLowerCase();
      return haystack.includes(term);
    });
  }, [options, query]);

  return (
    <div ref={rootRef} className="relative">
      <div className="relative">
        <input
          id={id}
          type="text"
          autoComplete="off"
          value={query}
          disabled={disabled}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            const nextValue = event.target.value;
            setQuery(nextValue);
            onChange(nextValue);
            setOpen(true);
          }}
          placeholder={placeholder}
          className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-3 pr-14 text-sm text-gray-900 shadow-sm outline-none ring-teal-700/20 placeholder:text-gray-400 focus:border-teal-600 focus:ring-2 dark:border-gray-600 dark:bg-gray-950 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:border-teal-400 dark:focus:ring-teal-400/30"
        />
        {query.trim().length > 0 ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              onChange("");
              setOpen(true);
            }}
            disabled={disabled}
            aria-label={clearLabel}
            className="absolute right-7 top-1/2 -translate-y-1/2 rounded-full p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        ) : null}
        <ChevronDown
          className={cn(
            "pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 transition-transform dark:text-gray-500",
            open ? "rotate-180" : ""
          )}
          strokeWidth={1.5}
        />
      </div>

      {open ? (
        <ul className="absolute z-50 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-gray-200 bg-white py-1 shadow-lg dark:border-gray-700 dark:bg-gray-900">
          {loading && filteredOptions.length === 0 ? (
            <li className="px-3 py-2 text-xs text-gray-500 dark:text-gray-400">
              {loadingLabel ?? "Loading..."}
            </li>
          ) : filteredOptions.length === 0 ? (
            <li className="px-3 py-2 text-xs text-gray-500 dark:text-gray-400">{emptyLabel}</li>
          ) : (
            filteredOptions.map((option) => {
              const selected = query.trim().toLowerCase() === option.value.toLowerCase();
              return (
                <li key={option.value}>
                  <button
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      const pickedValue = option.value;
                      setQuery(pickedValue);
                      onChange(pickedValue);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between px-3 py-2 text-left text-sm transition-colors",
                      selected
                        ? "bg-teal-50 text-teal-800 dark:bg-teal-900/30 dark:text-teal-200"
                        : "text-gray-800 hover:bg-teal-50 hover:text-teal-800 dark:text-gray-200 dark:hover:bg-teal-900/30 dark:hover:text-teal-200"
                    )}
                  >
                    <span className="font-medium">{option.label}</span>
                    {option.description ? (
                      <span className="ml-3 text-xs text-gray-500 dark:text-gray-400">{option.description}</span>
                    ) : null}
                  </button>
                </li>
              );
            })
          )}
        </ul>
      ) : null}
    </div>
  );
};
