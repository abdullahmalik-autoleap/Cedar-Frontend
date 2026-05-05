"use client";

import { ArrowDown, ArrowUp } from "lucide-react";

interface CatalogSortableThProps {
  label: string;
  field: string;
  currentField: string;
  currentOrder: 1 | -1;
  onSort: (field: string) => void;
  sortAscLabel: string;
  sortDescLabel: string;
  className?: string;
}

export const CatalogSortableTh = ({
  label,
  field,
  currentField,
  currentOrder,
  onSort,
  sortAscLabel,
  sortDescLabel,
  className,
}: CatalogSortableThProps) => {
  const active = currentField === field;
  const sortLabel = active && currentOrder === -1 ? sortDescLabel : sortAscLabel;

  return (
    <th
      scope="col"
      className={
        className ??
        "border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400"
      }
    >
      <button
        type="button"
        onClick={() => onSort(field)}
        className="inline-flex items-center gap-1 text-left font-semibold text-gray-800 hover:text-teal-700 dark:text-gray-200 dark:hover:text-teal-400"
        aria-label={`${label}: ${sortLabel}`}
      >
        {label}
        {active ? (
          currentOrder === 1 ? (
            <ArrowUp className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden />
          ) : (
            <ArrowDown className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden />
          )
        ) : null}
      </button>
    </th>
  );
};
