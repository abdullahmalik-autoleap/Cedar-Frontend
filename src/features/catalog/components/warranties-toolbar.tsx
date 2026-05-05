"use client";

import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { useTranslations } from "next-intl";

import { SplitButton } from "@/shared/components/ui/split-button";
import { cn } from "@/shared/lib/cn";

export type WarrantiesTypeFilter = "all" | "part" | "tire";
export type WarrantiesStatusFilter = "all" | "active" | "inactive";

/** What kind of warranty the user picked from the +Warranty split menu. */
export type WarrantyCreatePreset = "part" | "tire" | "tpp";

export interface WarrantiesToolbarProps {
  disabled?: boolean;
  /** Search input — debounced upstream by the hook. */
  search: string;
  onSearchChange: (value: string) => void;
  /** Clicking the +Warranty body uses the default preset ("tire"). */
  onCreate: (preset: WarrantyCreatePreset) => void;
}

function useCloseOnOutside(open: boolean, close: () => void, containerRef: React.RefObject<HTMLDivElement | null>) {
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
  }, [open, close, containerRef]);
}

/**
 * Top toolbar row: search on the left, +Warranty split button on the right.
 *
 * The filter chips + view toggle live in `WarrantiesFiltersBar` (second row)
 * so they can sit just above the table header and align with its first
 * content column.
 */
export function WarrantiesToolbar({
  disabled,
  search,
  onSearchChange,
  onCreate,
}: WarrantiesToolbarProps) {
  const t = useTranslations("catalog");
  const searchId = "catalog-warranties-toolbar-search";
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const createMenuRef = useRef<HTMLDivElement>(null);
  useCloseOnOutside(createMenuOpen, () => setCreateMenuOpen(false), createMenuRef);

  // Search input + button share the same h-9 (36px) so they line up exactly.
  // The input drops its border in favour of a ring so its visible height is
  // not inflated by 1px on each side.
  return (
    <div className="flex flex-col gap-3 px-4 pt-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative w-full max-w-[480px]">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          strokeWidth={1.75}
          aria-hidden
        />
        <label htmlFor={searchId} className="sr-only">
          {t("warrantiesSearchLabel")}
        </label>
        <input
          id={searchId}
          type="search"
          data-testid="catalog-warranties-search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          disabled={disabled}
          placeholder={t("warrantiesSearchPlaceholder")}
          className={cn(
            "h-9 w-full rounded-lg border-0 bg-white py-2 pl-10 pr-3 text-sm text-slate-900 ring-1 ring-inset ring-slate-200 placeholder:text-slate-400 transition-colors",
            "focus:outline-none focus:ring-2 focus:ring-teal-500/40",
            "disabled:opacity-50",
            "dark:bg-navy-800 dark:text-slate-100 dark:ring-navy-600 dark:placeholder:text-slate-500"
          )}
        />
      </div>

      <div ref={createMenuRef} className="relative shrink-0">
        <SplitButton
          variant="primary"
          size="md"
          disabled={disabled}
          onAction={() => onCreate("tire")}
          menuOpen={createMenuOpen}
          onMenuToggle={() => setCreateMenuOpen((o) => !o)}
        >
          {t("toolbarAddWarranty")}
        </SplitButton>
        {createMenuOpen ? (
          <div
            role="menu"
            className="absolute right-0 top-full z-50 mt-1 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl dark:border-navy-600 dark:bg-navy-900"
          >
            {(
              [
                { id: "part", label: t("warrantyCreatePresetPart") },
                { id: "tire", label: t("warrantyCreatePresetTire") },
                { id: "tpp", label: t("warrantyCreatePresetTpp") },
              ] as ReadonlyArray<{ id: WarrantyCreatePreset; label: string }>
            ).map((option) => (
              <button
                key={option.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  setCreateMenuOpen(false);
                  onCreate(option.id);
                }}
                className="block w-full px-3 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-navy-800"
              >
                {option.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
