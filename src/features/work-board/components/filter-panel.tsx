"use client";

import { useEffect, useRef, useMemo, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";

import type { WorkboardEnhancedTag, WorkboardTech } from "../types";
import { FilterPanelShell } from "@/shared/components/ui/filter-panel-shell";
import { buildWorkboardTagBuckets, toTagChipItems } from "@/shared/lib/tag-domain";

import type { WorkboardFilters } from "../types";

import { FilterChipGroup } from "@/shared/components/ui/filter-chip-group";

interface FilterPanelProps {
  isOpen: boolean;
  onClose: () => void;
  filters: WorkboardFilters;
  onToggleArrayItem: (
    key: "techs" | "priorities" | "tags" | "customerTags" | "finalizeType",
    id: string
  ) => void;
  onSetFilter: <K extends keyof WorkboardFilters>(
    key: K,
    value: WorkboardFilters[K]
  ) => void;
  onClearAll: () => void;
  activeCount: number;
  techs: WorkboardTech[];
  allTags: WorkboardEnhancedTag[];
}

const AUTHORIZATION_OPTIONS = ["approved", "pending", "declined"] as const;
const ORDER_STATUS_OPTIONS = ["estimate", "invoice"] as const;
const FINALIZE_OPTIONS = [
  { id: "notFinalized", labelKey: "filterFinalizeUnpaid" },
  { id: "partiallyPaid", labelKey: "filterFinalizePartial" },
  { id: "fullyPaid", labelKey: "filterFinalizeFull" },
  { id: "accountsReceivable", labelKey: "filterFinalizeReceivable" },
] as const;

export const FilterPanel = ({
  isOpen,
  onClose,
  filters,
  onToggleArrayItem,
  onSetFilter,
  onClearAll,
  activeCount,
  techs,
  allTags,
}: FilterPanelProps) => {
  const t = useTranslations("workBoard");

  useEffect(() => {
    if (!isOpen) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  const { priorityTags, serviceTags, customerTags } = useMemo(
    () => buildWorkboardTagBuckets(allTags),
    [allTags]
  );

  const priorityChips = useMemo(() => toTagChipItems(priorityTags), [priorityTags]);
  const serviceTagChips = useMemo(() => toTagChipItems(serviceTags), [serviceTags]);
  const customerTagChips = useMemo(() => toTagChipItems(customerTags), [customerTags]);

  const selectedWriterLabel = filters.serviceWriter
    ? (() => {
        const sw = techs.find((t) => t._id === filters.serviceWriter);
        return sw ? `${sw.firstName} ${sw.lastName}` : null;
      })()
    : null;

  const selectedTechLabels =
    filters.techs.length > 0
      ? filters.techs
          .map((id) => techs.find((t) => t._id === id)?.initials ?? id)
          .join(", ")
      : null;

  return (
    <FilterPanelShell
      isOpen={isOpen}
      onClose={onClose}
      title={t("filterPanelTitle")}
      clearAllLabel={t("filterClearAll")}
      closeLabel={t("filterClose")}
      activeCount={activeCount}
      onClearAll={onClearAll}
    >
            {/* Service Writer (single-select) */}
            <FilterSection title={t("filterServiceWriter")} count={filters.serviceWriter ? 1 : 0}>
              <PersonDropdown
                items={techs}
                selected={filters.serviceWriter ? [filters.serviceWriter] : []}
                onSelect={(id) =>
                  onSetFilter("serviceWriter", id === filters.serviceWriter ? "" : id)
                }
                placeholder={t("filterAll")}
                summaryLabel={selectedWriterLabel}
                multi={false}
              />
            </FilterSection>

            {/* Technician (multi-select) */}
            <FilterSection title={t("filterTechnicians")} count={filters.techs.length}>
              <PersonDropdown
                items={techs}
                selected={filters.techs}
                onSelect={(id) => onToggleArrayItem("techs", id)}
                placeholder={t("filterAll")}
                summaryLabel={selectedTechLabels}
                multi
              />
            </FilterSection>

            {/* Priority */}
            <FilterSection title={t("filterPriorities")} count={filters.priorities.length}>
              <FilterChipGroup
                items={priorityChips}
                selected={filters.priorities}
                onToggle={(id) => onToggleArrayItem("priorities", id)}
              />
            </FilterSection>

            {/* Authorization */}
            <FilterSection title={t("filterAuthorization")} count={filters.authorizationStatus ? 1 : 0}>
              <SingleSelectGroup
                options={AUTHORIZATION_OPTIONS.map((v) => ({
                  value: v,
                  label: t(`filterAuth_${v}`),
                }))}
                selected={filters.authorizationStatus}
                onSelect={(v) =>
                  onSetFilter("authorizationStatus", v === filters.authorizationStatus ? "" : v)
                }
                allLabel={t("filterAll")}
                showAll
                onSelectAll={() => onSetFilter("authorizationStatus", "")}
              />
            </FilterSection>

            {/* Order Status */}
            <FilterSection title={t("filterOrderStatus")} count={filters.orderStatus ? 1 : 0}>
              <SingleSelectGroup
                options={ORDER_STATUS_OPTIONS.map((v) => ({
                  value: v,
                  label: t(`filterOrder_${v}`),
                }))}
                selected={filters.orderStatus}
                onSelect={(v) =>
                  onSetFilter("orderStatus", v === filters.orderStatus ? "" : v)
                }
                allLabel={t("filterAll")}
                showAll
                onSelectAll={() => onSetFilter("orderStatus", "")}
              />
            </FilterSection>

            {/* Payment Status */}
            <FilterSection title={t("filterPaymentStatus")} count={filters.finalizeType.length}>
              <div className="flex flex-col gap-1.5">
                {FINALIZE_OPTIONS.map((opt) => {
                  const checked = filters.finalizeType.includes(opt.id);
                  return (
                    <label
                      key={opt.id}
                      className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-xs text-gray-700 transition-colors hover:bg-slate-50 dark:text-gray-300 dark:hover:bg-gray-800"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => onToggleArrayItem("finalizeType", opt.id)}
                        className="h-3.5 w-3.5 rounded border-gray-300 text-teal-600 focus:ring-teal-500 dark:border-gray-600 dark:bg-gray-800"
                      />
                      {t(opt.labelKey)}
                    </label>
                  );
                })}
              </div>
            </FilterSection>

            {/* Service Tags */}
            {serviceTagChips.length > 0 && (
              <FilterSection title={t("filterServiceTags")} count={filters.tags.length}>
                <FilterChipGroup
                  items={serviceTagChips}
                  selected={filters.tags}
                  onToggle={(id) => onToggleArrayItem("tags", id)}
                />
              </FilterSection>
            )}

            {/* Customer Tags */}
            {customerTagChips.length > 0 && (
              <FilterSection title={t("filterCustomerTags")} count={filters.customerTags.length}>
                <FilterChipGroup
                  items={customerTagChips}
                  selected={filters.customerTags}
                  onToggle={(id) => onToggleArrayItem("customerTags", id)}
                />
              </FilterSection>
            )}
    </FilterPanelShell>
  );
};

// ---------------------------------------------------------------------------
// Internal subcomponents
// ---------------------------------------------------------------------------

function FilterSection({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          {title}
        </span>
        {count > 0 && (
          <span className="rounded-full bg-teal-100 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-teal-700 dark:bg-teal-900/40 dark:text-teal-300">
            {count}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

function PersonDropdown({
  items,
  selected,
  onSelect,
  placeholder,
  summaryLabel,
  multi,
}: {
  items: WorkboardTech[];
  selected: string[];
  onSelect: (id: string) => void;
  placeholder: string;
  summaryLabel: string | null;
  multi: boolean;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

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

  const hasSelection = selected.length > 0;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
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

      {open && (
        <div className="absolute left-0 right-0 z-10 mt-1 max-h-52 overflow-y-auto rounded-lg border border-gray-200 bg-white py-1 shadow-lg dark:border-gray-700 dark:bg-gray-800">
          {/* "All" / clear option */}
          <button
            type="button"
            onClick={() => {
              if (multi) {
                selected.forEach((id) => onSelect(id));
              } else if (selected.length > 0) {
                onSelect(selected[0]!);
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
            {!hasSelection && <Check className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" strokeWidth={2} />}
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
                {isSelected && <Check className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" strokeWidth={2} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function SingleSelectGroup({
  options,
  selected,
  onSelect,
  allLabel,
  showAll,
  onSelectAll,
}: {
  options: { value: string; label: string }[];
  selected: string;
  onSelect: (value: string) => void;
  allLabel: string;
  showAll: boolean;
  onSelectAll: () => void;
}) {
  const btnClass = (active: boolean) =>
    `rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
      active
        ? "bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-200"
        : "bg-slate-100 text-gray-600 hover:bg-slate-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700"
    }`;

  return (
    <div className="flex flex-wrap gap-1.5">
      {showAll && (
        <button type="button" onClick={onSelectAll} className={btnClass(!selected)}>
          {allLabel}
        </button>
      )}
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onSelect(opt.value)}
          className={btnClass(selected === opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
