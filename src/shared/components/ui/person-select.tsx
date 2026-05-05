"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

interface WorkboardTech {
  _id: string;
  firstName?: string;
  lastName?: string;
  initials?: string;
}

interface PersonSelectProps {
  items: WorkboardTech[];
  selected: string[];
  onSelect: (id: string) => void;
  placeholder: string;
  summaryLabel: string | null;
  multi: boolean;
}

export const PersonSelect = ({
  items,
  selected,
  onSelect,
  placeholder,
  summaryLabel,
  multi,
}: PersonSelectProps) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const hasSelection = selected.length > 0;

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
          hasSelection
            ? "border-teal-300 bg-teal-50/50 text-teal-800 dark:border-teal-600 dark:bg-teal-900/20 dark:text-teal-200"
            : "border-gray-200 bg-white text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:border-gray-600"
        }`}
      >
        <span className={hasSelection ? "font-medium" : "text-gray-400 dark:text-gray-500"}>
          {summaryLabel ?? placeholder}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-gray-400 transition-transform dark:text-gray-500 ${open ? "rotate-180" : ""}`}
          strokeWidth={1.5}
        />
      </button>

      {open ? (
        <div className="absolute left-0 right-0 z-10 mt-1 max-h-52 overflow-y-auto rounded-lg border border-gray-200 bg-white py-1 shadow-lg dark:border-gray-700 dark:bg-gray-800">
          <button
            type="button"
            onClick={() => {
              if (multi) {
                selected.forEach((id) => onSelect(id));
              } else if (selected.length > 0) {
                const selectedId = selected[0];
                if (selectedId) onSelect(selectedId);
              }
              if (!multi) setOpen(false);
            }}
            className={`flex w-full items-center gap-2.5 px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-slate-50 dark:hover:bg-gray-700 ${
              !hasSelection ? "text-teal-700 dark:text-teal-300" : "text-gray-600 dark:text-gray-400"
            }`}
          >
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gray-100 text-[9px] font-bold text-gray-500 dark:bg-gray-700 dark:text-gray-400">
              —
            </span>
            <span className="flex-1">{placeholder}</span>
            {!hasSelection ? <Check className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" strokeWidth={2} /> : null}
          </button>

          {items.map((person) => {
            const isSelected = selected.includes(person._id);
            return (
              <button
                key={person._id}
                type="button"
                onClick={() => {
                  onSelect(person._id);
                  if (!multi) setOpen(false);
                }}
                className={`flex w-full items-center gap-2.5 px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-slate-50 dark:hover:bg-gray-700 ${
                  isSelected ? "text-teal-700 dark:text-teal-300" : "text-gray-700 dark:text-gray-300"
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${
                    isSelected
                      ? "bg-teal-600 text-white dark:bg-teal-500"
                      : "bg-gray-200 text-gray-600 dark:bg-gray-600 dark:text-gray-300"
                  }`}
                >
                  {person.initials}
                </span>
                <span className="flex-1">
                  {person.firstName} {person.lastName}
                </span>
                {isSelected ? <Check className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" strokeWidth={2} /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};
