"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";

import { cn } from "@/shared/lib/cn";

export interface FilterChipDropdownOption<T extends string> {
  value: T;
  label: string;
  /** When this option is selected, the chip behaves as the "default/all" state. */
  isDefault?: boolean;
}

export interface FilterChipDropdownProps<T extends string> {
  /** Short prefix label e.g. "Type", "Status". */
  label: string;
  value: T;
  onChange: (next: T) => void;
  options: ReadonlyArray<FilterChipDropdownOption<T>>;
  /** When an option is the default, expose a small × to clear back to it. */
  clearAriaLabel?: string;
  disabled?: boolean;
}

/**
 * Compact filter chip that opens a small select-style menu.
 *
 * - When the selected value is the option marked `isDefault`, the chip renders
 *   in its neutral (un-styled) state — just `Label · All`.
 * - When a non-default value is selected, the chip switches to its active
 *   teal style and surfaces a small × to reset.
 */
export function FilterChipDropdown<T extends string>({
  label,
  value,
  onChange,
  options,
  clearAriaLabel,
  disabled,
}: FilterChipDropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    function handleClick(event: MouseEvent) {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(event.target as Node)) close();
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open, close]);

  const defaultOption = options.find((o) => o.isDefault);
  const selected = options.find((o) => o.value === value) ?? defaultOption ?? options[0];
  const isDefault = Boolean(selected?.isDefault);

  // The chip reads as a single token: "Label · Value ▾". A thin middot
  // separates the prefix label from the selected value (no leading colored
  // dot — those felt heavy at this size).
  return (
    <div ref={containerRef} className="relative inline-block">
      <div
        className={cn(
          "inline-flex h-7 items-center overflow-hidden rounded-md border text-xs font-medium transition-colors",
          isDefault
            ? "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-navy-600 dark:bg-navy-900 dark:text-slate-300 dark:hover:border-navy-500 dark:hover:text-slate-100"
            : "border-teal-300 bg-teal-50 text-teal-800 hover:border-teal-400 dark:border-teal-500/40 dark:bg-teal-500/15 dark:text-teal-200",
          disabled && "cursor-not-allowed opacity-50"
        )}
      >
        <button
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="inline-flex h-full items-center gap-1 pl-2 pr-1.5"
        >
          <span className="text-slate-500 dark:text-slate-400">{label}</span>
          <span aria-hidden className="text-slate-300 dark:text-slate-600">·</span>
          <span className={cn("font-semibold", isDefault ? "text-slate-700 dark:text-slate-200" : undefined)}>
            {selected?.label}
          </span>
          <ChevronDown className={cn("ml-0.5 h-3 w-3 shrink-0 opacity-70 transition-transform", open && "rotate-180")} />
        </button>
        {!isDefault && defaultOption ? (
          <button
            type="button"
            disabled={disabled}
            aria-label={clearAriaLabel ?? `Clear ${label}`}
            onClick={() => onChange(defaultOption.value)}
            className="inline-flex h-full items-center border-l border-teal-200 px-1.5 text-teal-700 transition-colors hover:bg-teal-100/60 dark:border-teal-500/30 dark:text-teal-200 dark:hover:bg-teal-500/20"
          >
            <X className="h-3 w-3" />
          </button>
        ) : null}
      </div>

      {open ? (
        <div
          role="listbox"
          className="absolute left-0 z-50 mt-1 min-w-[180px] overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-xl dark:border-navy-600 dark:bg-navy-900"
        >
          {options.map((option) => {
            const checked = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={checked}
                onClick={() => {
                  onChange(option.value);
                  close();
                }}
                className={cn(
                  "flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm transition-colors",
                  checked
                    ? "bg-teal-50 text-teal-800 dark:bg-teal-500/15 dark:text-teal-200"
                    : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-navy-800"
                )}
              >
                <span>{option.label}</span>
                {checked ? <Check className="h-3.5 w-3.5" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
