"use client";

import type { ReactNode } from "react";
import { useLocale } from "next-intl";

import type { ConcernCatalogRecord, DeferredServiceRecord } from "../lib/mock-types";
import { getLocalizedText } from "@/shared/lib/get-localized-text";

import type {
  ConcernCatalogSuggestion,
  ConcernCatalogSuggestionKind,
  ConcernSuggestionGroups,
} from "../lib/concern-catalog-suggestion-types";
import type { CommonConcernsLabels } from "../lib/create-repair-order-labels";
import type { PartsTechPendingItem } from "../lib/extract-partstech-items-from-estimate";

import { DeferredServicesRailSection } from "./deferred-services-rail-section";
import { PendingPartsTechPartCard } from "./pending-partstech-part-card";
import { RepairOrderSuggestionCard } from "./repair-order-suggestion-card";

// ── Types ────────────────────────────────────────────
interface RepairOrderSuggestionRailLabels {
  title: string;
  loading: string;
  error: string;
  retry: string;
  empty: string;
  linkedServicesLoading: string;
  linkedServicesEmpty: string;
  dragHint: string;
  sectionServices: string;
  sectionPartLookups: string;
  sectionLabor: string;
  sectionParts: string;
  sectionTires: string;
  sectionDiscounts: string;
  sectionBundles: string;
  kindService: string;
  kindPartLookup: string;
  kindLabor: string;
  kindPart: string;
  kindTire: string;
  kindDiscount: string;
  kindBundle: string;
  kindInspection: string;
  kindOther: string;
}

interface RepairOrderSuggestionRailProps {
  groups?: ConcernSuggestionGroups;
  deferredServices?: DeferredServiceRecord[];
  deferredServicesLoading?: boolean;
  pendingPartsTechParts?: PartsTechPendingItem[];
  commonConcerns?: ConcernCatalogRecord[];
  commonConcernsLoading?: boolean;
  concernsOnlyMode?: boolean;
  linkedServicesMode?: boolean;
  isLoading: boolean;
  isError: boolean;
  errorMessage: string | null;
  onRetry: () => void;
  disableDrag: boolean;
  onClickAdd?: (suggestion: ConcernCatalogSuggestion) => void;
  onClickAddDeferredService?: (service: DeferredServiceRecord) => void;
  onAssignPendingPartsTechPart?: (item: PartsTechPendingItem) => void;
  onClickAddConcern?: (concern: ConcernCatalogRecord) => void;
  onHoverConcern?: (concern: ConcernCatalogRecord) => void;
  commonConcernLabels?: CommonConcernsLabels;
  deferredServicesLabels?: {
    title: string;
    loading: string;
    empty: string;
    fromRo: string;
    deferredAt: string;
    total: string;
    clickHint: string;
  };
  labels: RepairOrderSuggestionRailLabels;
  pendingPartsLabels?: {
    title: string;
    hint: string;
    assign: string;
  };
  /** Extra rail sections rendered above the main catalog (e.g. NAPA live parts). */
  extraSection?: ReactNode;
  /** Called when the user clicks "Browse all part lookups". */
  onBrowsePartLookups?: () => void;
  /** Label for the browse button. */
  browsePartLookupsLabel?: string;
  /** Multi-select catalog rows to drop as a group. */
  selectedRefs?: Set<string>;
  onToggleCatalogSelect?: (ref: string) => void;
  onClearCatalogSelection?: () => void;
  /** Pre-formatted "N selected" summary; omit row when null/undefined. */
  catalogSelectionSummary?: string | null;
  clearCatalogSelectionLabel?: string;
}

function kindLabelForSuggestion(
  kind: ConcernCatalogSuggestionKind,
  labelSet: RepairOrderSuggestionRailLabels,
): string {
  const map: Record<ConcernCatalogSuggestionKind, string> = {
    service: labelSet.kindService,
    partLookup: labelSet.kindPartLookup,
    labor: labelSet.kindLabor,
    part: labelSet.kindPart,
    tire: labelSet.kindTire,
    discount: labelSet.kindDiscount,
    bundle: labelSet.kindBundle,
    inspection: labelSet.kindInspection,
    other: labelSet.kindOther,
  };
  return map[kind];
}

// ── Component ────────────────────────────────────────
export const RepairOrderSuggestionRail = ({
  groups,
  deferredServices,
  deferredServicesLoading = false,
  pendingPartsTechParts,
  commonConcerns,
  commonConcernsLoading = false,
  concernsOnlyMode = false,
  linkedServicesMode = false,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  disableDrag,
  onClickAdd,
  onClickAddDeferredService,
  onAssignPendingPartsTechPart,
  onClickAddConcern,
  onHoverConcern,
  commonConcernLabels,
  deferredServicesLabels,
  labels,
  pendingPartsLabels,
  extraSection,
  onBrowsePartLookups,
  browsePartLookupsLabel,
  selectedRefs,
  onToggleCatalogSelect,
  onClearCatalogSelection,
  catalogSelectionSummary,
  clearCatalogSelectionLabel,
}: RepairOrderSuggestionRailProps) => {
  const selectionSet = selectedRefs ?? new Set<string>();
  const railHasSelection = selectionSet.size > 0;
  const locale = useLocale();
  const hasGroups = groups != null;
  const hasCommonConcerns = (commonConcerns?.length ?? 0) > 0;
  const hasDeferredServices = (deferredServices?.length ?? 0) > 0;
  const total =
    (groups?.services?.length ?? 0) +
    (groups?.partLookups?.length ?? 0) +
    (groups?.labor?.length ?? 0) +
    (groups?.parts?.length ?? 0) +
    (groups?.tires?.length ?? 0) +
    (groups?.discounts?.length ?? 0) +
    (groups?.bundles?.length ?? 0) +
    (groups?.others?.length ?? 0);
  const showCommonConcernsSection =
    commonConcernLabels != null && (concernsOnlyMode || commonConcernsLoading || hasCommonConcerns);
  const showCatalogSections = !concernsOnlyMode;
  const showCatalogEmptyState = !showCommonConcernsSection;
  const showDeferredServicesSection =
    deferredServicesLabels != null && (deferredServicesLoading || hasDeferredServices);
  const hasPendingParts = (pendingPartsTechParts?.length ?? 0) > 0;

  const flatCatalogSuggestions: ConcernCatalogSuggestion[] =
    groups == null
      ? []
      : [
          ...groups.services,
          ...groups.labor,
          ...groups.parts,
          ...groups.partLookups,
          ...groups.tires,
          ...groups.bundles,
          ...groups.discounts,
          ...groups.inspections,
          ...(groups.others ?? []),
        ];

  return (
    <aside
      className="relative flex h-full min-h-0 flex-col bg-white p-4 dark:bg-[#0C1222]"
      aria-label={labels.title}
      onMouseDown={(e) => {
        const el = e.target as HTMLElement | null;
        if (
          el?.closest(
            "button, a, input, textarea, select, label, [contenteditable='true']"
          )
        ) {
          return;
        }
        e.preventDefault();
      }}
    >
      <h2 className="shrink-0 text-sm font-semibold text-slate-900 dark:text-slate-50">{labels.title}</h2>
      <p className="mt-0.5 shrink-0 text-[11px] text-slate-500 dark:text-slate-500">
        {showCommonConcernsSection ? commonConcernLabels.hint : labels.dragHint}
      </p>
      {onBrowsePartLookups != null && showCatalogSections ? (
        <div className="mt-2 shrink-0">
          <button
            type="button"
            onClick={onBrowsePartLookups}
            className="rounded-full border border-slate-400/90 bg-gradient-to-b from-slate-100 to-slate-200/80 px-2.5 py-1 text-[11px] font-semibold text-slate-800 shadow-xs transition-colors hover:from-slate-200 hover:to-slate-200/90 dark:border-[#475569] dark:from-[#1e293b] dark:to-[#1a2234] dark:text-slate-100 dark:hover:from-[#243044] dark:hover:to-[#1a2234]"
          >
            {browsePartLookupsLabel ?? "Browse all"}
          </button>
        </div>
      ) : null}
      <div className="relative mt-3 min-h-0 flex-1 overflow-y-auto pr-1">
        {extraSection != null ? extraSection : null}

        {hasPendingParts && pendingPartsLabels ? (
          <div className="mb-5 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-500">
              {pendingPartsLabels.title}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400">{pendingPartsLabels.hint}</p>
            <div className="flex flex-col gap-2">
              {pendingPartsTechParts?.map((item, index) => (
                <PendingPartsTechPartCard
                  key={item.key}
                  item={item}
                  dragId={`pt-pending:${index.toString()}`}
                  disabled={disableDrag}
                  assignLabel={pendingPartsLabels.assign}
                  onAssign={onAssignPendingPartsTechPart}
                />
              ))}
            </div>
          </div>
        ) : null}

        {showCommonConcernsSection ? (
          <div className="mb-5 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-500">
              {commonConcernLabels.title}
            </p>
            {commonConcernsLoading ? (
              <p className="text-xs text-slate-600 dark:text-slate-400">{commonConcernLabels.loading}</p>
            ) : hasCommonConcerns ? (
              <div className="flex flex-col gap-2">
                {commonConcerns?.map((concern) => (
                  <button
                    key={concern.id}
                    type="button"
                    onClick={() => onClickAddConcern?.(concern)}
                    onMouseEnter={() => onHoverConcern?.(concern)}
                    onFocus={() => onHoverConcern?.(concern)}
                    className="rounded-lg border border-slate-200 bg-slate-50/95 p-2.5 text-left shadow-sm transition-colors hover:border-slate-400 hover:bg-white dark:border-[#334155] dark:bg-[#111827]/80 dark:hover:border-[#475569] dark:hover:bg-[#1a2234]"
                  >
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-50">
                      {getLocalizedText(concern.name, concern.nameFR, locale).trim() || concern.name}
                    </p>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-600 dark:text-slate-400">{commonConcernLabels.empty}</p>
            )}
          </div>
        ) : null}

        {showDeferredServicesSection && deferredServicesLabels ? (
          <DeferredServicesRailSection
            services={deferredServices ?? []}
            isLoading={deferredServicesLoading}
            labels={deferredServicesLabels}
            onClickAdd={onClickAddDeferredService}
          />
        ) : null}

        {showCatalogSections ? (
          isLoading ? (
            linkedServicesMode ? (
              <p className="text-xs text-slate-600 dark:text-slate-400">{labels.linkedServicesLoading}</p>
            ) : (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={`rail-skeleton-${index.toString()}`}
                    className="h-16 animate-pulse rounded-lg border border-slate-200 bg-slate-100 dark:border-[#334155] dark:bg-[#111827]"
                  />
                ))}
              </div>
            )
          ) : isError ? (
            <div className="space-y-2">
              <p className="text-xs text-red-600 dark:text-red-400">{errorMessage ?? labels.error}</p>
              <button
                type="button"
                onClick={onRetry}
                className="rounded-lg border border-slate-400/90 bg-slate-100 px-2 py-1 text-xs font-medium text-slate-800 hover:bg-slate-200 dark:border-[#475569] dark:bg-[#1a2234] dark:text-slate-200 dark:hover:bg-[#243044]"
              >
                {labels.retry}
              </button>
            </div>
          ) : !hasGroups || total === 0 ? (
            showCatalogEmptyState ? (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {linkedServicesMode ? labels.linkedServicesEmpty : labels.empty}
              </p>
            ) : null
          ) : (
            <div className="flex flex-col gap-2">
              {flatCatalogSuggestions.map((s) => (
                <RepairOrderSuggestionCard
                  key={s.ref}
                  suggestion={s}
                  kindLabel={kindLabelForSuggestion(s.kind, labels)}
                  disabled={disableDrag}
                  dragHint={labels.dragHint}
                  railHasSelection={railHasSelection}
                  isSelected={selectionSet.has(s.ref)}
                  onToggleSelect={() => onToggleCatalogSelect?.(s.ref)}
                  onClickAdd={onClickAdd}
                />
              ))}
            </div>
          )
        ) : null}
      </div>

      {/* Selection toast — floats at the bottom of the rail, no layout shift */}
      <div
        aria-live="polite"
        className={`pointer-events-none absolute bottom-4 left-4 right-4 flex justify-center transition-all duration-200 ${
          railHasSelection && catalogSelectionSummary
            ? "translate-y-0 opacity-100"
            : "translate-y-2 opacity-0"
        }`}
      >
        <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-slate-400/90 bg-gradient-to-b from-slate-100 to-slate-200/85 px-3 py-1.5 shadow-md dark:border-[#475569] dark:from-[#1e293b] dark:to-[#1a2234]">
          <span className="text-[11px] font-semibold text-slate-900 dark:text-slate-100">
            {catalogSelectionSummary}
          </span>
          {onClearCatalogSelection != null && clearCatalogSelectionLabel != null ? (
            <>
              <span className="text-[11px] text-slate-400 dark:text-slate-600" aria-hidden>·</span>
              <button
                type="button"
                onClick={onClearCatalogSelection}
                className="text-[11px] font-semibold text-slate-700 underline-offset-2 hover:text-slate-900 hover:underline dark:text-slate-300 dark:hover:text-slate-100"
              >
                {clearCatalogSelectionLabel}
              </button>
            </>
          ) : null}
        </div>
      </div>
    </aside>
  );
};
