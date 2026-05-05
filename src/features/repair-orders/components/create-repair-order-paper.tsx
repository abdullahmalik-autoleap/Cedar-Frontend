"use client";

import type { ComponentProps } from "react";

import type { CatalogServiceRow, ConcernCatalogRecord } from "../lib/mock-types";

import type { ConcernStagedCatalogItem, RepairOrderConcernDraft } from "../lib/repair-order-concern-draft";
import type {
  ServiceAddCatalogRow,
  ServiceAddTypeFilter,
} from "../lib/service-add-line-types";
import { useTranslations } from "next-intl";

import { CreateRepairOrderPaperCanvas, type PaperCanvasMode } from "./create-repair-order-paper-canvas";

export type { PaperCanvasMode };

interface CreateRepairOrderPaperProps {
  phase: "pick" | "concerns";
  canvasMode: PaperCanvasMode;
  roNumber: string | null;
  estimateTitle: string | null;
  workflowName: string | null;
  concernDrafts: RepairOrderConcernDraft[];
  intakeTopCatalogConcerns?: ConcernCatalogRecord[];
  intakeTopCatalogConcernsLoading?: boolean;
  onSelectIntakeTopCatalogConcern?: (concern: ConcernCatalogRecord) => void;
  onHoverIntakeTopCatalogConcern?: (concern: ConcernCatalogRecord) => void;
  workTopCatalogConcerns?: ConcernCatalogRecord[];
  workTopCatalogConcernsLoading?: boolean;
  onSelectWorkTopCatalogConcern?: (concern: ConcernCatalogRecord) => void;
  onHoverWorkTopCatalogConcern?: (concern: ConcernCatalogRecord) => void;
  selectedConcernId: string | null;
  onSelectConcernId: (id: string) => void;
  focusedServiceId: string | null;
  onFocusServiceId: (id: string | null) => void;
  onDeleteConcern: (draftId: string) => void;
  onUpdateConcern: (
    draftId: string,
    updates: Partial<Pick<RepairOrderConcernDraft, "category" | "notes" | "concernType">>
  ) => void;
  onDeleteService: (draftId: string, serviceLineId: string) => void;
  serviceSearchConcernId: string | null;
  serviceSearchQuery: string;
  onSearchServiceQueryChange: (draftId: string, query: string) => void;
  onSearchServiceSubmit: (draftId: string) => void;
  serviceSearchRows: CatalogServiceRow[];
  serviceSearchLoading: boolean;
  serviceSearchError: string | null;
  onPickSearchService: (draftId: string, service: CatalogServiceRow) => void;
  onAddBlankService: (draftId: string) => void;
  onOpenTireQuote: (draftId: string) => void;
  lineItemSearchByService: Record<string, string>;
  lineItemTypeFilterByService: Record<string, ServiceAddTypeFilter>;
  lineItemSearchRows: ServiceAddCatalogRow[];
  lineItemSearchLoading: boolean;
  lineItemSearchError: string | null;
  onLineItemSearchQueryChange: (serviceId: string, query: string) => void;
  onLineItemTypeFilterChange: (serviceId: string, type: ServiceAddTypeFilter) => void;
  onPickLineItem: (draftId: string, serviceId: string, row: ServiceAddCatalogRow) => void;
  onOpenAddPalette: (draftId: string, serviceId: string, via: "kbd" | "link") => void;
  onOpenServiceTireQuote: (draftId: string, serviceId: string) => void;
  onOpenServicePartLookup: (draftId: string, serviceId: string) => void;
  onAddRowFocus: (draftId: string, serviceId: string) => void;
  onOverflowPick: (
    draftId: string,
    serviceId: string,
    action: "tire_quote" | "tire_storage" | "discount" | "ro_fee"
  ) => void;
  onOverflowOpen: (draftId: string, serviceId: string) => void;
  registerAddRowInputRef: (serviceId: string, node: HTMLInputElement | null) => void;
  autoEditServiceId?: string | null;
  onUpdateLineItem: (
    draftId: string,
    lineItemId: string,
    updates: Partial<
      Pick<
        ConcernStagedCatalogItem,
        "quantity" | "unitPrice" | "title" | "titleFr" | "isTaxable" | "discountType" | "discountValue"
      >
    >
  ) => void;
  onSubmitConcernText: (text: string) => void;
  onAddConcernComposerOpenChange?: (isOpen: boolean) => void;
  onAddConcernComposerFocusChange?: (isFocused: boolean) => void;
  suppressConcernSelectionHighlight?: boolean;
  onAddLaborFromPart?: (draftId: string, lineId: string) => void;
  laborLookupLoadingIds?: Set<string>;
  parsePending: boolean;
  shellPending: boolean;
  isDragActive: boolean;
  /** True while dragging an existing staged service line — canvas uses reorder drop targets. */
  isServiceDragActive?: boolean;
  showDocumentHeader?: boolean;
  canvasLabels: ComponentProps<typeof CreateRepairOrderPaperCanvas>["labels"];
  labels: {
    documentTitle: string;
    roLabel: string;
    statusHeading: string;
    pickVehiclePrompt: string;
    concernsPromptIntake: string;
  };
}

export function CreateRepairOrderPaper({
  phase,
  canvasMode,
  roNumber,
  estimateTitle,
  workflowName,
  concernDrafts,
  intakeTopCatalogConcerns = [],
  intakeTopCatalogConcernsLoading = false,
  onSelectIntakeTopCatalogConcern,
  onHoverIntakeTopCatalogConcern,
  workTopCatalogConcerns = [],
  workTopCatalogConcernsLoading = false,
  onSelectWorkTopCatalogConcern,
  onHoverWorkTopCatalogConcern,
  selectedConcernId,
  onSelectConcernId,
  focusedServiceId,
  onFocusServiceId,
  onDeleteConcern,
  onUpdateConcern,
  onDeleteService,
  serviceSearchConcernId,
  serviceSearchQuery,
  onSearchServiceQueryChange,
  onSearchServiceSubmit,
  serviceSearchRows,
  serviceSearchLoading,
  serviceSearchError,
  onPickSearchService,
  onAddBlankService,
  onOpenTireQuote,
  lineItemSearchByService,
  lineItemTypeFilterByService,
  lineItemSearchRows,
  lineItemSearchLoading,
  lineItemSearchError,
  onLineItemSearchQueryChange,
  onLineItemTypeFilterChange,
  onPickLineItem,
  onOpenAddPalette,
  onOpenServiceTireQuote,
  onOpenServicePartLookup,
  onAddRowFocus,
  onOverflowPick,
  onOverflowOpen,
  registerAddRowInputRef,
  autoEditServiceId = null,
  onUpdateLineItem,
  onSubmitConcernText,
  onAddConcernComposerOpenChange,
  onAddConcernComposerFocusChange,
  suppressConcernSelectionHighlight,
  onAddLaborFromPart,
  laborLookupLoadingIds,
  parsePending,
  shellPending,
  isDragActive,
  isServiceDragActive = false,
  showDocumentHeader = true,
  canvasLabels,
  labels,
}: CreateRepairOrderPaperProps) {
  const t = useTranslations("repairOrders.create");
  const headerSub =
    phase === "pick"
      ? labels.pickVehiclePrompt
      : phase === "concerns" && canvasMode === "concerns_intake"
        ? labels.concernsPromptIntake
        : null;

  return (
    <article
      className="relative flex min-h-[min(70vh,520px)] flex-col rounded-lg border border-slate-200 bg-white p-8 dark:border-[#243044] dark:bg-[#111827]"
      aria-label={labels.documentTitle}
    >
      {showDocumentHeader ? (
        <header className="mb-6 border-b border-dashed border-slate-200 pb-4 dark:border-[#243044]">
          <div className="flex items-start justify-between gap-6">
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-baseline gap-x-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">
                <span>{labels.documentTitle}</span>
                {estimateTitle ? (
                  <>
                    <span className="font-normal text-slate-300 dark:text-slate-600" aria-hidden>
                      /
                    </span>
                    <span className="max-w-[min(100%,36rem)] truncate font-sans text-sm font-semibold normal-case tracking-normal text-slate-800 dark:text-slate-100">
                      {estimateTitle}
                    </span>
                  </>
                ) : null}
              </p>
              {workflowName ? (
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                  <span className="font-medium uppercase tracking-wide text-slate-500 dark:text-slate-500">
                    {labels.statusHeading}
                  </span>{" "}
                  <span className="font-medium text-slate-800 dark:text-slate-200">{workflowName}</span>
                </p>
              ) : null}
              {headerSub ? <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{headerSub}</p> : null}
            </div>

            <div className="shrink-0 text-right">
              {roNumber ? (
                <div className="flex flex-col items-end gap-0.5" role="group" aria-label={labels.roLabel}>
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                    {labels.roLabel}
                  </span>
                  <span className="font-mono text-3xl font-semibold leading-none tracking-tight tabular-nums text-slate-900 dark:text-slate-50">
                    {roNumber}
                  </span>
                </div>
              ) : (
                <span className="block font-serif text-2xl font-medium leading-none text-slate-300 dark:text-slate-600">
                  —
                </span>
              )}
            </div>
          </div>
        </header>
      ) : null}

      <div className={`${showDocumentHeader ? "mt-8" : ""} flex-1`}>
        <CreateRepairOrderPaperCanvas
          mode={canvasMode}
          drafts={concernDrafts}
          intakeTopCatalogConcerns={intakeTopCatalogConcerns}
          intakeTopCatalogConcernsLoading={intakeTopCatalogConcernsLoading}
          onSelectIntakeTopCatalogConcern={onSelectIntakeTopCatalogConcern}
          onHoverIntakeTopCatalogConcern={onHoverIntakeTopCatalogConcern}
          workTopCatalogConcerns={workTopCatalogConcerns}
          workTopCatalogConcernsLoading={workTopCatalogConcernsLoading}
          onSelectWorkTopCatalogConcern={onSelectWorkTopCatalogConcern}
          onHoverWorkTopCatalogConcern={onHoverWorkTopCatalogConcern}
          parsePending={parsePending}
          parsingLabel={t("concernsParsing")}
          selectedConcernId={selectedConcernId}
          onSelectConcernId={onSelectConcernId}
          focusedServiceId={focusedServiceId}
          onFocusServiceId={onFocusServiceId}
          onDeleteConcern={onDeleteConcern}
          onUpdateConcern={onUpdateConcern}
          onDeleteService={onDeleteService}
          serviceSearchConcernId={serviceSearchConcernId}
          serviceSearchQuery={serviceSearchQuery}
          onSearchServiceQueryChange={onSearchServiceQueryChange}
          onSearchServiceSubmit={onSearchServiceSubmit}
          serviceSearchRows={serviceSearchRows}
          serviceSearchLoading={serviceSearchLoading}
          serviceSearchError={serviceSearchError}
          onPickSearchService={onPickSearchService}
          onAddBlankService={onAddBlankService}
          onOpenTireQuote={onOpenTireQuote}
          lineItemSearchByService={lineItemSearchByService}
          lineItemTypeFilterByService={lineItemTypeFilterByService}
          lineItemSearchRows={lineItemSearchRows}
          lineItemSearchLoading={lineItemSearchLoading}
          lineItemSearchError={lineItemSearchError}
          onLineItemSearchQueryChange={onLineItemSearchQueryChange}
          onLineItemTypeFilterChange={onLineItemTypeFilterChange}
          onPickLineItem={onPickLineItem}
          onOpenAddPalette={onOpenAddPalette}
          onOpenServiceTireQuote={onOpenServiceTireQuote}
          onOpenServicePartLookup={onOpenServicePartLookup}
          onAddRowFocus={onAddRowFocus}
          onOverflowPick={onOverflowPick}
          onOverflowOpen={onOverflowOpen}
          registerAddRowInputRef={registerAddRowInputRef}
          autoEditServiceId={autoEditServiceId}
          onUpdateLineItem={onUpdateLineItem}
          deleteConcernAria={t("deleteConcernAria")}
          deleteServiceAria={t("deleteServiceAria")}
          onSubmitConcernText={onSubmitConcernText}
          onAddConcernComposerOpenChange={onAddConcernComposerOpenChange}
          onAddConcernComposerFocusChange={onAddConcernComposerFocusChange}
          suppressConcernSelectionHighlight={suppressConcernSelectionHighlight}
          onAddLaborFromPart={onAddLaborFromPart}
          laborLookupLoadingIds={laborLookupLoadingIds}
          isDragActive={isDragActive}
          isServiceDragActive={isServiceDragActive}
          shellPending={shellPending}
          disableEdits={false}
          labels={canvasLabels}
        />
      </div>
    </article>
  );
}
