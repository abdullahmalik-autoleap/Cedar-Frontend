"use client"; // Client: dialog state, keyboard navigation, search debounce

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckIcon, ChevronRightIcon, SearchIcon, XIcon } from "lucide-react";

import { cn } from "@/shared/lib/cn";

import type { PartLookupPosition, PartLookupTerm } from "../hooks/use-part-lookup-search";
import { usePartLookupPositions, usePartLookupSearch } from "../hooks/use-part-lookup-search";

// ── Types ────────────────────────────────────────────
export interface PartLookupSelection {
  partTerminologyId: number;
  partTerminologyName: string;
  positionId?: number;
  position?: string;
}

export interface PartLookupPickerDialogLabels {
  title: string;
  searchPlaceholder: string;
  browseCommon: string;
  noResults: string;
  loading: string;
  selectPosition: string;
  positionDefault: string;
  back: string;
  confirm: string;
  commonBadge: string;
}

interface PartLookupPickerDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (selection: PartLookupSelection) => void;
  labels: PartLookupPickerDialogLabels;
}

// ── Component ────────────────────────────────────────
export const PartLookupPickerDialog = ({
  isOpen,
  onClose,
  onSelect,
  labels,
}: PartLookupPickerDialogProps) => {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedTerm, setSelectedTerm] = useState<PartLookupTerm | null>(null);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Debounce the search query
  useEffect(() => {
    const timer = setTimeout(() => { setDebouncedQuery(query); }, 200);
    return () => { clearTimeout(timer); };
  }, [query]);

  const { data: searchResults, isFetching } = usePartLookupSearch(debouncedQuery);
  const { data: positions, isLoading: positionsLoading } = usePartLookupPositions(
    selectedTerm?.partTerminologyId ?? null
  );

  const terms = searchResults ?? [];

  // Reset state when dialog opens/closes
  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setDebouncedQuery("");
      setSelectedTerm(null);
      setFocusedIndex(0);
      setTimeout(() => { searchInputRef.current?.focus(); }, 50);
    }
  }, [isOpen]);

  // Reset focused index when results change
  useEffect(() => {
    setFocusedIndex(0);
  }, [terms.length]);

  const handleSelectTerm = useCallback((term: PartLookupTerm) => {
    setSelectedTerm(term);
    setFocusedIndex(0);
  }, []);

  const handleSelectPosition = useCallback(
    (pos: PartLookupPosition | null) => {
      if (!selectedTerm) return;
      onSelect({
        partTerminologyId: selectedTerm.partTerminologyId,
        partTerminologyName: selectedTerm.name,
        positionId: pos?.positionId,
        position: pos?.position,
      });
      onClose();
    },
    [selectedTerm, onSelect, onClose]
  );

  const handleBack = useCallback(() => {
    setSelectedTerm(null);
    setFocusedIndex(0);
    setTimeout(() => { searchInputRef.current?.focus(); }, 50);
  }, []);

  const handleSearchKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (selectedTerm) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setFocusedIndex((i) => Math.min(i + 1, terms.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setFocusedIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter" && terms[focusedIndex]) {
        handleSelectTerm(terms[focusedIndex]);
      } else if (e.key === "Escape") {
        onClose();
      }
    },
    [selectedTerm, terms, focusedIndex, handleSelectTerm, onClose]
  );

  if (!isOpen) return null;

  const hasPositions = (positions?.length ?? 0) > 0;
  const onlyDefault =
    (positions?.length ?? 0) === 1 &&
    (positions?.[0]?.position.toLowerCase() ?? "") === "default";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={labels.title}
    >
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/50 dark:bg-black/70"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div className="relative z-10 flex w-full max-w-md flex-col rounded-xl bg-white shadow-xl dark:bg-[#111827]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-[#243044]">
          {selectedTerm ? (
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={handleBack}
                className="shrink-0 rounded-full p-1 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-[#1A2234]"
                aria-label={labels.back}
              >
                <ChevronRightIcon strokeWidth={1.5} className="h-4 w-4 rotate-180" />
              </button>
              <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                {selectedTerm.name}
              </p>
            </div>
          ) : (
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {labels.title}
            </p>
          )}
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-full p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-[#1A2234]"
            aria-label="Close"
          >
            <XIcon strokeWidth={1.5} className="h-4 w-4" />
          </button>
        </div>

        {selectedTerm ? (
          /* ── Position step ── */
          <div className="flex flex-col">
            <p className="px-4 pt-3 pb-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              {labels.selectPosition}
            </p>

            {positionsLoading ? (
              <div className="px-4 py-6">
                <p className="text-sm text-slate-500 dark:text-slate-400">{labels.loading}</p>
              </div>
            ) : !hasPositions || onlyDefault ? (
              // Only one "Default" position or no positions — confirm immediately
              <div className="px-4 pb-4 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    handleSelectPosition(
                      positions != null && positions.length > 0 ? (positions[0] ?? null) : null
                    );
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-teal-800 active:bg-teal-900"
                >
                  <CheckIcon strokeWidth={1.5} className="h-4 w-4" />
                  {labels.confirm}
                </button>
              </div>
            ) : (
              <ul className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-[#1A2234]">
                {positions?.map((pos) => (
                  <li key={`${pos.positionId.toString()}-${pos.position}`}>
                    <button
                      type="button"
                      onClick={() => { handleSelectPosition(pos); }}
                      className="flex w-full items-center justify-between px-4 py-2.5 text-sm text-slate-900 hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-[#1A2234]"
                    >
                      <span>{pos.position}</span>
                      <ChevronRightIcon
                        strokeWidth={1.5}
                        className="h-4 w-4 text-slate-400 dark:text-slate-500"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          /* ── Search step ── */
          <>
            <div className="border-b border-slate-100 px-3 py-2 dark:border-[#243044]">
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 focus-within:border-teal-700 dark:border-[#243044] dark:bg-[#2D3B52]">
                <SearchIcon
                  strokeWidth={1.5}
                  className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500"
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); }}
                  onKeyDown={handleSearchKeyDown}
                  placeholder={labels.searchPlaceholder}
                  className="flex-1 bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
                  autoComplete="off"
                />
                {isFetching ? (
                  <div className="h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-teal-700 border-t-transparent" />
                ) : query.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => { setQuery(""); }}
                    className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
                    aria-label="Clear search"
                  >
                    <XIcon strokeWidth={1.5} className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
            </div>

            {terms.length === 0 && !isFetching && debouncedQuery.length > 0 ? (
              <div className="px-4 py-6">
                <p className="text-sm text-slate-500 dark:text-slate-400">{labels.noResults}</p>
              </div>
            ) : terms.length === 0 && isFetching ? (
              <div className="px-4 py-6">
                <p className="text-sm text-slate-500 dark:text-slate-400">{labels.loading}</p>
              </div>
            ) : (
              <>
                {debouncedQuery === "" && terms.length > 0 ? (
                  <p className="px-4 pt-3 pb-1 text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {labels.browseCommon}
                  </p>
                ) : null}
                <ul
                  ref={listRef}
                  className="max-h-72 overflow-y-auto py-1"
                  role="listbox"
                  aria-label={labels.title}
                >
                  {terms.map((term, index) => (
                    <li
                      key={term.partTerminologyId}
                      role="option"
                      aria-selected={index === focusedIndex}
                    >
                      <button
                        type="button"
                        onClick={() => { handleSelectTerm(term); }}
                        className={cn(
                          "flex w-full items-center justify-between px-4 py-2.5 text-left text-sm transition-colors",
                          index === focusedIndex
                            ? "bg-teal-50 text-teal-900 dark:bg-[rgba(14,113,105,0.15)] dark:text-teal-200"
                            : "text-slate-900 hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-[#1A2234]"
                        )}
                        onMouseEnter={() => { setFocusedIndex(index); }}
                      >
                        <span className="truncate">{term.name}</span>
                        <div className="ml-2 flex shrink-0 items-center gap-1.5">
                          {term.isCommon ? (
                            <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-700 dark:bg-[rgba(14,113,105,0.2)] dark:text-teal-400">
                              {labels.commonBadge}
                            </span>
                          ) : null}
                          <ChevronRightIcon
                            strokeWidth={1.5}
                            className="h-4 w-4 text-slate-400 dark:text-slate-500"
                          />
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};
