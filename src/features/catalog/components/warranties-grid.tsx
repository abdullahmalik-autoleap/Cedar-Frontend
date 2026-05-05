"use client";

import { cn } from "@/shared/lib/cn";

import type { CatalogWarrantyRow } from "@/features/catalog/lib/catalog-api-types";

import { WarrantyCard } from "./warranty-card";

export interface WarrantiesGridProps {
  records: CatalogWarrantyRow[];
  loading: boolean;
  selectedIds: ReadonlySet<string>;
  onToggleRow: (id: string) => void;
  onWarrantyClick: (row: CatalogWarrantyRow) => void;
  onWarrantyEdit: (row: CatalogWarrantyRow) => void;
  onWarrantyDuplicate: (row: CatalogWarrantyRow) => void;
  onWarrantyToggleActive: (row: CatalogWarrantyRow, nextActive: boolean) => void;
  onWarrantyDelete: (row: CatalogWarrantyRow) => void;
  /** When non-null, render an empty-state node in place of the cards. */
  emptyState?: React.ReactNode;
}

const SKELETON_CARD_COUNT = 6;

const GRID_COLS = "grid-cols-1 md:grid-cols-2 xl:grid-cols-3";
const GRID_GAP = "gap-4";

function CardSkeleton() {
  return (
    <div className="flex h-full animate-pulse flex-col overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-navy-700 dark:bg-navy-900">
      <div className="h-1.5 w-full bg-slate-200 dark:bg-navy-700" />
      <div className="flex flex-1 flex-col gap-5 p-5">
        <div className="flex items-start gap-3">
          <div className="h-4 w-4 rounded bg-slate-200 dark:bg-navy-700" />
          <div className="h-9 w-9 rounded-md bg-slate-200 dark:bg-navy-700" />
          <div className="flex-1 space-y-1.5">
            <div className="h-4 w-40 rounded bg-slate-200 dark:bg-navy-700" />
            <div className="h-3 w-28 rounded bg-slate-200 dark:bg-navy-700" />
          </div>
          <div className="h-5 w-14 rounded-full bg-slate-200 dark:bg-navy-700" />
          <div className="h-6 w-6 rounded bg-slate-200 dark:bg-navy-700" />
        </div>
        <div className="space-y-2">
          <div className="h-7 w-24 rounded bg-slate-200 dark:bg-navy-700" />
          <div className="h-3.5 w-20 rounded bg-slate-200 dark:bg-navy-700" />
        </div>
        <div className="grid grid-cols-3 gap-3 border-t border-slate-100 pt-4 dark:border-navy-700">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-1.5">
              <div className="h-3.5 w-12 rounded bg-slate-200 dark:bg-navy-700" />
              <div className="h-2.5 w-16 rounded bg-slate-200/70 dark:bg-navy-700/70" />
            </div>
          ))}
        </div>
        <div className="mt-auto space-y-1.5">
          <div className="h-2.5 w-12 rounded bg-slate-200/70 dark:bg-navy-700/70" />
          <div className="flex gap-1.5">
            <div className="h-5 w-16 rounded-full bg-slate-200 dark:bg-navy-700" />
            <div className="h-5 w-20 rounded-full bg-slate-200 dark:bg-navy-700" />
            <div className="h-5 w-14 rounded-full bg-slate-200 dark:bg-navy-700" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Card-grid rendering of warranties. Mirrors the list-row data; uses the
 * same cell components and formatters so the two views stay in sync.
 */
export function WarrantiesGrid({
  records,
  loading,
  selectedIds,
  onToggleRow,
  onWarrantyClick,
  onWarrantyEdit,
  onWarrantyDuplicate,
  onWarrantyToggleActive,
  onWarrantyDelete,
  emptyState,
}: WarrantiesGridProps) {
  if (loading && records.length === 0) {
    return (
      <div className={cn("grid px-4 py-4", GRID_GAP, GRID_COLS)}>
        {Array.from({ length: SKELETON_CARD_COUNT }).map((_, i) => (
          <CardSkeleton key={`grid-skel-${i}`} />
        ))}
      </div>
    );
  }

  if (emptyState) {
    return <div className="px-0">{emptyState}</div>;
  }

  return (
    <div className={cn("grid px-4 py-4", GRID_GAP, GRID_COLS)}>
      {records.map((row) => (
        <WarrantyCard
          key={row._id}
          row={row}
          selected={selectedIds.has(row._id)}
          onToggle={onToggleRow}
          onClick={onWarrantyClick}
          onEdit={onWarrantyEdit}
          onDuplicate={onWarrantyDuplicate}
          onToggleActive={onWarrantyToggleActive}
          onDelete={onWarrantyDelete}
        />
      ))}
    </div>
  );
}
