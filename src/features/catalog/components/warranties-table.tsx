"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useTranslations } from "next-intl";

import { Checkbox } from "@/shared/components/ui/checkbox";
import { TableSkeletonRow } from "@/shared/components/ui/table-skeleton-row";
import { cn } from "@/shared/lib/cn";

import type { CatalogWarrantyRow } from "@/features/catalog/lib/catalog-api-types";

import { WarrantyActionsCell } from "./warranty-cells/warranty-actions-cell";
import { WarrantyCoverageCell } from "./warranty-cells/warranty-coverage-cell";
import { WarrantyNameCell } from "./warranty-cells/warranty-name-cell";
import { WarrantyPricingCell } from "./warranty-cells/warranty-pricing-cell";
import { WarrantyStatusCell } from "./warranty-cells/warranty-status-cell";
import { WarrantyTaxableCell } from "./warranty-cells/warranty-taxable-cell";
import { WarrantyTermsCell } from "./warranty-cells/warranty-terms-cell";
import { WarrantyTypeChipCell } from "./warranty-cells/warranty-type-chip-cell";

export type WarrantiesSortField = "title" | "warrantyType" | "isActive" | "pricing";

export interface WarrantiesTableProps {
  records: CatalogWarrantyRow[];
  loading: boolean;
  /** Sort + selection state are owned by the section; this table is presentational. */
  sortField: string;
  sortOrder: 1 | -1;
  onSort: (field: WarrantiesSortField) => void;
  selectedIds: ReadonlySet<string>;
  onToggleRow: (id: string) => void;
  onToggleAll: (nextChecked: boolean) => void;
  /** When non-null, render an empty-state node in place of <tbody> rows. */
  emptyState?: React.ReactNode;
  onWarrantyClick: (row: CatalogWarrantyRow) => void;
  onWarrantyEdit: (row: CatalogWarrantyRow) => void;
  onWarrantyDuplicate: (row: CatalogWarrantyRow) => void;
  onWarrantyToggleActive: (row: CatalogWarrantyRow, nextActive: boolean) => void;
  onWarrantyDelete: (row: CatalogWarrantyRow) => void;
}

interface ColumnSpec {
  /** Stable id used for skeleton / colspan accounting. */
  id: string;
  thClass: string;
  /** Tailwind width class used by the loading skeleton. */
  skeletonWidth: string;
  skeletonLines?: 1 | 2;
}

const SKELETON_ROW_COUNT = 8;

// First two columns (select + name) are pinned-left as a single unit; the
// last column (actions) is pinned-right. Their widths drive the `left`/`right`
// offsets used by the sticky positioning below.
const SELECT_COL_WIDTH = "w-10"; // 40px
const NAME_COL_WIDTH = "min-w-[220px]";
const ACTIONS_COL_WIDTH = "w-12"; // 48px

const COLUMNS: ReadonlyArray<ColumnSpec> = [
  { id: "select", thClass: SELECT_COL_WIDTH, skeletonWidth: "h-4 w-4 rounded" },
  { id: "name", thClass: NAME_COL_WIDTH, skeletonWidth: "w-40" },
  { id: "type", thClass: "w-[88px]", skeletonWidth: "w-14" },
  { id: "coverage", thClass: "min-w-[200px]", skeletonWidth: "w-44", skeletonLines: 2 },
  { id: "pricing", thClass: "min-w-[200px]", skeletonWidth: "w-32", skeletonLines: 2 },
  { id: "terms", thClass: "min-w-[180px]", skeletonWidth: "w-28" },
  { id: "taxable", thClass: "w-[88px]", skeletonWidth: "w-10" },
  { id: "status", thClass: "w-[100px]", skeletonWidth: "w-16" },
  { id: "actions", thClass: ACTIONS_COL_WIDTH, skeletonWidth: "h-6 w-6 rounded" },
];

const TOTAL_COL_COUNT = COLUMNS.length;

const headerBaseClass =
  "border-b border-slate-200 bg-slate-50 px-3 py-2.5 text-left text-xs font-semibold text-slate-600 dark:border-navy-700 dark:bg-navy-900 dark:text-slate-300";

// Sticky positioning utilities. `left-0` for the select cell; `left-10`
// (40px) for the name cell so the two pinned cells render as a single unit.
const PIN_LEFT_SELECT = "sticky left-0 z-20";
const PIN_LEFT_NAME = "sticky left-10 z-20";
const PIN_RIGHT = "sticky right-0 z-20";

const PIN_LEFT_SELECT_HEAD = "sticky left-0 z-30";
const PIN_LEFT_NAME_HEAD = "sticky left-10 z-30";
const PIN_RIGHT_HEAD = "sticky right-0 z-30";

/**
 * Background tokens for pinned cells — must be opaque so non-pinned content
 * doesn't bleed through during horizontal scroll. Mirror the row's own
 * hover/selected state via the `group/row` parent.
 */
function pinnedBodyBgClass(selected: boolean): string {
  return selected
    ? "bg-teal-50 group-hover/row:bg-teal-50 dark:bg-navy-900 dark:group-hover/row:bg-navy-900"
    : "bg-white group-hover/row:bg-slate-50 dark:bg-navy-900 dark:group-hover/row:bg-navy-800";
}

interface SortableHeaderProps {
  label: string;
  field: WarrantiesSortField;
  currentField: string;
  currentOrder: 1 | -1;
  onSort: (field: WarrantiesSortField) => void;
  className?: string;
  align?: "left" | "right";
}

function SortableHeader({
  label,
  field,
  currentField,
  currentOrder,
  onSort,
  className,
  align = "left",
}: SortableHeaderProps) {
  const t = useTranslations("catalog");
  const active = currentField === field;
  const ariaSort: "none" | "ascending" | "descending" = !active
    ? "none"
    : currentOrder === 1
      ? "ascending"
      : "descending";
  const sortLabel = active && currentOrder === -1 ? t("sortDesc") : t("sortAsc");

  return (
    <th scope="col" className={cn(headerBaseClass, className)} aria-sort={ariaSort}>
      <button
        type="button"
        onClick={() => onSort(field)}
        className={cn(
          "group inline-flex items-center gap-1 transition-colors",
          active
            ? "text-teal-700 dark:text-teal-300"
            : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100",
          align === "right" && "ml-auto"
        )}
        aria-label={`${label}: ${sortLabel}`}
      >
        <span
          className={cn(
            "border-b-2 pb-0.5 transition-colors",
            active
              ? "border-teal-500/70 dark:border-teal-400/60"
              : "border-transparent group-hover:border-slate-200 dark:group-hover:border-navy-600"
          )}
        >
          {label}
        </span>
        {active ? (
          currentOrder === 1 ? (
            <ArrowUp className="h-3 w-3 shrink-0" strokeWidth={2} />
          ) : (
            <ArrowDown className="h-3 w-3 shrink-0" strokeWidth={2} />
          )
        ) : (
          <ArrowUpDown
            className="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-60"
            strokeWidth={2}
          />
        )}
      </button>
    </th>
  );
}

/**
 * Tracks horizontal scroll position on a container and exposes whether the
 * caller has scrolled away from the left/right edges. Used to fade in
 * elevation cues on the pinned columns.
 */
function useScrollEdgeShadows(ref: React.RefObject<HTMLDivElement | null>) {
  const [edges, setEdges] = useState({ left: false, right: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    function update() {
      if (!el) return;
      const overflowing = el.scrollWidth - el.clientWidth > 1;
      setEdges({
        left: overflowing && el.scrollLeft > 0,
        right: overflowing && el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
      });
    }

    update();
    el.addEventListener("scroll", update, { passive: true });

    const ro = new ResizeObserver(update);
    ro.observe(el);

    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [ref]);

  return edges;
}

export function WarrantiesTable({
  records,
  loading,
  sortField,
  sortOrder,
  onSort,
  selectedIds,
  onToggleRow,
  onToggleAll,
  emptyState,
  onWarrantyClick,
  onWarrantyEdit,
  onWarrantyDuplicate,
  onWarrantyToggleActive,
  onWarrantyDelete,
}: WarrantiesTableProps) {
  const t = useTranslations("catalog");

  const allSelectedOnPage =
    records.length > 0 && records.every((r) => selectedIds.has(r._id));
  const someSelectedOnPage =
    !allSelectedOnPage && records.some((r) => selectedIds.has(r._id));

  const scrollRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLTableElement>(null);
  const { left: shadowLeft, right: shadowRight } = useScrollEdgeShadows(scrollRef);

  // Track widths of the pinned-left (select + name) and pinned-right (actions)
  // column groups so we can overlay a SINGLE continuous shadow rail at their
  // inner edges. Per-cell box-shadow looks "ribbed" because each cell's shadow
  // is occluded by the next row's solid background; an absolutely-positioned
  // overlay sidesteps that.
  const [pinWidths, setPinWidths] = useState({ left: 0, right: 0 });
  useEffect(() => {
    const tbl = tableRef.current;
    if (!tbl) return;
    function measure() {
      const t = tableRef.current;
      if (!t) return;
      const heads = t.querySelectorAll<HTMLTableCellElement>("thead th");
      if (heads.length === 0) return;
      const left = (heads[0]?.offsetWidth ?? 0) + (heads[1]?.offsetWidth ?? 0);
      const right = heads[heads.length - 1]?.offsetWidth ?? 0;
      setPinWidths((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
    }
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(tbl);
    return () => ro.disconnect();
  }, [records.length]);

  const pinHeadBg = "bg-slate-50 dark:bg-navy-900";

  return (
    <div className="relative overflow-hidden bg-white dark:bg-navy-900">
      <div ref={scrollRef} className="relative overflow-x-auto">
        <table
          ref={tableRef}
          className="min-w-full border-separate text-sm"
          style={{ borderSpacing: 0 }}
        >
          <colgroup>
            {COLUMNS.map((col) => (
              <col key={col.id} className={col.thClass} />
            ))}
          </colgroup>
          <thead className="sticky top-0 z-10">
            <tr>
              <th
                scope="col"
                className={cn(headerBaseClass, SELECT_COL_WIDTH, PIN_LEFT_SELECT_HEAD, pinHeadBg)}
              >
                <Checkbox
                  size="sm"
                  checked={allSelectedOnPage}
                  indeterminate={someSelectedOnPage}
                  disabled={loading || records.length === 0}
                  onChange={(event) => onToggleAll(event.target.checked)}
                  aria-label={t("warrantyToggleAllAria")}
                />
              </th>
              <SortableHeader
                label={t("colWarrantyName")}
                field="title"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                className={cn(PIN_LEFT_NAME_HEAD, pinHeadBg)}
              />
              <SortableHeader
                label={t("colWarrantyType")}
                field="warrantyType"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
              />
              <th scope="col" className={headerBaseClass}>
                {t("colWarrantyCoverage")}
              </th>
              <SortableHeader
                label={t("colWarrantyPricing")}
                field="pricing"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
              />
              <th scope="col" className={headerBaseClass}>
                {t("colWarrantyTerms")}
              </th>
              <th scope="col" className={headerBaseClass}>
                {t("colWarrantyTaxable")}
              </th>
              <SortableHeader
                label={t("colWarrantyStatus")}
                field="isActive"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
              />
              <th
                scope="col"
                className={cn(
                  headerBaseClass,
                  ACTIONS_COL_WIDTH,
                  "text-right",
                  PIN_RIGHT_HEAD,
                  pinHeadBg
                )}
              >
                <span className="sr-only">{t("colWarrantyActions")}</span>
              </th>
            </tr>
          </thead>

          {loading && records.length === 0 ? (
            <tbody>
              {Array.from({ length: SKELETON_ROW_COUNT }).map((_, i) => (
                <TableSkeletonRow
                  key={`skel-${i}`}
                  widths={COLUMNS.map((c) => c.skeletonWidth)}
                  lines={COLUMNS.map((c) => c.skeletonLines ?? 1) as ReadonlyArray<1 | 2>}
                />
              ))}
            </tbody>
          ) : emptyState ? (
            <tbody>
              <tr>
                <td colSpan={TOTAL_COL_COUNT} className="px-0 py-0">
                  {emptyState}
                </td>
              </tr>
            </tbody>
          ) : (
            <tbody className="[&>tr:not(:last-child)>td]:border-b [&>tr:not(:last-child)>td]:border-slate-100 dark:[&>tr:not(:last-child)>td]:border-navy-700">
              {records.map((row) => {
                const checked = selectedIds.has(row._id);
                const pinnedBg = pinnedBodyBgClass(checked);
                return (
                  <tr
                    key={row._id}
                    className={cn(
                      "group/row transition-colors",
                      checked
                        ? "bg-teal-50/40 hover:bg-teal-50/60 dark:bg-teal-500/10 dark:hover:bg-teal-500/15"
                        : "hover:bg-slate-50/70 dark:hover:bg-navy-800/40"
                    )}
                    onClick={() => onWarrantyClick(row)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        if (event.target !== event.currentTarget) return;
                        event.preventDefault();
                        onWarrantyClick(row);
                      }
                    }}
                    tabIndex={0}
                    aria-label={t("warrantyEditRowAria", { name: row.title?.trim() ?? "" })}
                  >
                    <td
                      className={cn("px-3 py-3 align-middle", PIN_LEFT_SELECT, pinnedBg)}
                      onClick={(event) => event.stopPropagation()}
                    >
                      <Checkbox
                        size="sm"
                        checked={checked}
                        onChange={() => onToggleRow(row._id)}
                        aria-label={t("warrantyToggleRowAria", { name: row.title?.trim() ?? "" })}
                      />
                    </td>
                    <td
                      className={cn("px-3 py-3 align-middle", PIN_LEFT_NAME, pinnedBg)}
                    >
                      <WarrantyNameCell row={row} onClick={() => onWarrantyEdit(row)} />
                    </td>
                    <td className="px-3 py-3 align-middle">
                      <WarrantyTypeChipCell row={row} />
                    </td>
                    <td className="px-3 py-3 align-middle">
                      <WarrantyCoverageCell row={row} />
                    </td>
                    <td className="px-3 py-3 align-middle">
                      <WarrantyPricingCell row={row} />
                    </td>
                    <td className="px-3 py-3 align-middle">
                      <WarrantyTermsCell row={row} />
                    </td>
                    <td className="px-3 py-3 align-middle">
                      <WarrantyTaxableCell row={row} />
                    </td>
                    <td className="px-3 py-3 align-middle">
                      <WarrantyStatusCell row={row} />
                    </td>
                    <td
                      className={cn(
                        "px-3 py-3 text-right align-middle",
                        PIN_RIGHT,
                        pinnedBg
                      )}
                      onClick={(event) => event.stopPropagation()}
                    >
                      <WarrantyActionsCell
                        row={row}
                        onEdit={onWarrantyEdit}
                        onDuplicate={onWarrantyDuplicate}
                        onToggleActive={onWarrantyToggleActive}
                        onDelete={onWarrantyDelete}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          )}
        </table>
      </div>

      {/* Continuous shadow rails for the pinned columns. Rendered as a sibling of
          the scroll container so they stay anchored to the viewport (not scrolled
          with the table content) and span the full table height as a single
          shadow rather than per-cell ribs. */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-y-0 z-30 w-0 transition-opacity duration-200",
          shadowLeft && pinWidths.left > 0 ? "opacity-100" : "opacity-0"
        )}
        style={{
          left: pinWidths.left,
          boxShadow: "8px 0 12px -4px rgba(15, 23, 42, 0.18)",
        }}
      />
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-y-0 z-30 w-0 transition-opacity duration-200",
          shadowRight && pinWidths.right > 0 ? "opacity-100" : "opacity-0"
        )}
        style={{
          right: pinWidths.right,
          boxShadow: "-8px 0 12px -4px rgba(15, 23, 42, 0.18)",
        }}
      />
    </div>
  );
}
