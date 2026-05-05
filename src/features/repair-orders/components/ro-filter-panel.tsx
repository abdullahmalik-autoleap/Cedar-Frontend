"use client";

import { useEffect, useMemo } from "react";
import { useTranslations } from "next-intl";

import type { WorkboardEnhancedTag, WorkboardTech, WorkflowColumn } from "../lib/mock-types";
import { FilterChipGroup } from "@/shared/components/ui/filter-chip-group";
import { FilterPanelShell } from "@/shared/components/ui/filter-panel-shell";
import { FilterSection } from "@/shared/components/ui/filter-section";
import { PersonSelect } from "@/shared/components/ui/person-select";
import { SingleSelectGroup } from "@/shared/components/ui/single-select-group";
import { buildWorkboardTagBuckets, toTagChipItems } from "@/shared/lib/tag-domain";

import type { RoFilters } from "../types";

interface RoFilterPanelProps {
  isOpen: boolean;
  onClose: () => void;
  filters: RoFilters;
  onToggleArrayItem: (
    key: "techs" | "tags" | "customerTags" | "finalizeType",
    id: string
  ) => void;
  onSetFilter: <K extends keyof RoFilters>(key: K, value: RoFilters[K]) => void;
  onClearAll: () => void;
  activeCount: number;
  techs: WorkboardTech[];
  allTags: WorkboardEnhancedTag[];
  workflows: WorkflowColumn[];
}

const AUTHORIZATION_OPTIONS = ["approved", "unapproved", "partially", "multipleAuth"] as const;
const ORDER_STATUS_OPTIONS = ["estimate", "invoice"] as const;
const FINALIZE_OPTIONS = [
  { id: "notFinalized", labelKey: "filterFinalizeUnpaid" },
  { id: "partiallyPaid", labelKey: "filterFinalizePartial" },
  { id: "fullyPaid", labelKey: "filterFinalizeFull" },
  { id: "accountsReceivable", labelKey: "filterFinalizeReceivable" },
] as const;

export const RoFilterPanel = ({
  isOpen,
  onClose,
  filters,
  onToggleArrayItem,
  onSetFilter,
  onClearAll,
  activeCount,
  techs,
  allTags,
  workflows,
}: RoFilterPanelProps) => {
  const t = useTranslations("repairOrders");

  useEffect(() => {
    if (!isOpen) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  const { serviceTags, customerTags } = useMemo(() => {
    const buckets = buildWorkboardTagBuckets(allTags);
    return {
      serviceTags: buckets.serviceTags,
      customerTags: buckets.customerTags,
    };
  }, [allTags]);

  const workflowChips = useMemo(
    () =>
      [...workflows]
        .sort((a, b) => a.order - b.order)
        .map((w) => ({ id: w._id, label: w.name, color: undefined })),
    [workflows]
  );

  const serviceTagChips = useMemo(() => toTagChipItems(serviceTags), [serviceTags]);
  const customerTagChips = useMemo(() => toTagChipItems(customerTags), [customerTags]);

  const selectedWriterLabel = filters.serviceWriter
    ? (() => {
        const sw = techs.find((tc) => tc._id === filters.serviceWriter);
        return sw ? `${sw.firstName} ${sw.lastName}` : null;
      })()
    : null;

  const selectedTechLabels =
    filters.techs.length > 0
      ? filters.techs
          .map((id) => techs.find((tc) => tc._id === id)?.initials ?? id)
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
            <FilterSection title={t("filterServiceWriter")} count={filters.serviceWriter ? 1 : 0}>
              <PersonSelect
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

            <FilterSection title={t("filterTechnicians")} count={filters.techs.length}>
              <PersonSelect
                items={techs}
                selected={filters.techs}
                onSelect={(id) => onToggleArrayItem("techs", id)}
                placeholder={t("filterAll")}
                summaryLabel={selectedTechLabels}
                multi
              />
            </FilterSection>

            <FilterSection title={t("filterWorkflow")} count={filters.workFlowStatus ? 1 : 0}>
              <SingleSelectGroup
                options={workflowChips.map((w) => ({ value: w.id, label: w.label }))}
                selected={filters.workFlowStatus}
                onSelect={(v) =>
                  onSetFilter("workFlowStatus", v === filters.workFlowStatus ? "" : v)
                }
                allLabel={t("filterAll")}
                onSelectAll={() => onSetFilter("workFlowStatus", "")}
              />
            </FilterSection>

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
                onSelectAll={() => onSetFilter("authorizationStatus", "")}
              />
            </FilterSection>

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
                onSelectAll={() => onSetFilter("orderStatus", "")}
              />
            </FilterSection>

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

            {serviceTagChips.length > 0 && (
              <FilterSection title={t("filterServiceTags")} count={filters.tags.length}>
                <FilterChipGroup
                  items={serviceTagChips}
                  selected={filters.tags}
                  onToggle={(id) => onToggleArrayItem("tags", id)}
                />
              </FilterSection>
            )}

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

