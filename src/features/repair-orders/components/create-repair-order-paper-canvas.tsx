"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useDroppable } from "@dnd-kit/core";
import { ChevronDown, Trash2 } from "lucide-react";
import { useLocale } from "next-intl";

import { defaultLocale, getCurrencyCode } from "@/i18n/config";
import { Button } from "@/shared/components/ui/button";
import {
  CONCERN_TYPE_VALUES,
  coerceConcernType,
} from "@/shared/lib/concern-types";
import { getLocalizedText } from "@/shared/lib/get-localized-text";

import type { CatalogServiceRow, ConcernCatalogRecord } from "../lib/mock-types";

import { groupStagedItemsByService } from "../lib/group-staged-items-by-service";
import {
  buildDragItemId,
  buildDropRowId,
} from "../lib/repair-order-line-item-dnd";
import type { ConcernStagedCatalogItem, RepairOrderConcernDraft } from "../lib/repair-order-concern-draft";

import {
  ConcernStagedCatalogLine,
  type ConcernStagedCatalogLineLabels,
} from "./concern-staged-catalog-line";
import { ServiceAddLineRow } from "./service-add-line-row";
import { ServiceActionMenu } from "./service-action-menu";
import type {
  ServiceAddCatalogRow,
  ServiceAddTypeFilter,
} from "../lib/service-add-line-types";

export type PaperCanvasMode = "placeholder" | "concerns_intake" | "concerns_work";

// ── Types ────────────────────────────────────────────
interface ConcernWorkCardLabels {
  workSectionEyebrow: string;
  concernBadge: string;
  serviceInlineSearchPlaceholder: string;
  serviceMenuSearchServices: string;
  serviceMenuBlankService: string;
  serviceMenuTireQuote: string;
  serviceSearchLoading: string;
  serviceSearchEmpty: string;
  addLineRowPlaceholder: string;
  addLineCmdkHint: string;
  addLineTypeToSearchHint: string;
  addLineChipAll: string;
  addLineChipParts: string;
  addLineChipLabor: string;
  addLineChipFees: string;
  addLineChipDiscounts: string;
  addLineChipPartLookup: string;
  addLineOpenFullPicker: string;
  addLineSearchError: string;
  addLineOnHand: string;
  addOverflowAddTireQuote: string;
  addOverflowAddTireStorage: string;
  addOverflowAddDiscount: string;
  addOverflowAddRoFee: string;
  addOverflowComingSoon: string;
  unassignedItemsHeading: string;
  unassignedItemsHint: string;
  addConcernNotesPlaceholder: string;
  concernTypeLabel: string;
  concernTypeOptions: Record<string, string>;
  dropTargetHint: string;
  dragHoverHeaderHint: string;
  dragHandleAriaLabel: string;
  stagedLine: ConcernStagedCatalogLineLabels;
}

interface ConcernWorkCardProps {
  draft: RepairOrderConcernDraft;
  index: number;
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
  autoEditServiceId: string | null;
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
  deleteConcernAria: string;
  deleteServiceAria: string;
  isDragActive: boolean;
  /** When an existing **service** line is being dragged, service rows switch to reorder (before/after) targets. */
  isDraggingService?: boolean;
  dragDisabled: boolean;
  disabled: boolean;
  labels: ConcernWorkCardLabels;
  suppressSelectionHighlight?: boolean;
  onAddLaborFromPart?: (draftId: string, lineId: string) => void;
  laborLookupLoadingIds?: Set<string>;
}

// ── Add Concern Input ────────────────────────────────
interface AddConcernInputProps {
  onSubmit: (text: string) => void;
  disabled: boolean;
  alwaysOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  onFocusChange?: (isFocused: boolean) => void;
  quickStarts?: ConcernCatalogRecord[];
  quickStartsLoading?: boolean;
  onSelectQuickStart?: (concern: ConcernCatalogRecord) => void;
  onHoverQuickStart?: (concern: ConcernCatalogRecord) => void;
  quickStartLabels?: {
    title: string;
    hint: string;
    empty: string;
    loading: string;
  };
  labels: {
    revealButton: string;
    placeholder: string;
    submit: string;
    cancel: string;
  };
}

const AddConcernInput = ({
  onSubmit,
  disabled,
  alwaysOpen = false,
  onOpenChange,
  onFocusChange,
  quickStarts = [],
  quickStartsLoading = false,
  onSelectQuickStart,
  onHoverQuickStart,
  quickStartLabels,
  labels,
}: AddConcernInputProps) => {
  const locale = useLocale();
  const [isOpen, setIsOpen] = useState(alwaysOpen);
  const [isFocused, setIsFocused] = useState(false);
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const handleOpen = () => {
    setIsOpen(true);
    onOpenChange?.(true);
    requestAnimationFrame(() => textareaRef.current?.focus());
  };

  const handleSubmit = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
    setValue("");
    requestAnimationFrame(() => textareaRef.current?.focus());
  };

  const handleCancel = () => {
    setValue("");
    if (alwaysOpen) {
      requestAnimationFrame(() => textareaRef.current?.focus());
      return;
    }
    setIsOpen(false);
    setIsFocused(false);
    onOpenChange?.(false);
    onFocusChange?.(false);
  };

  if (!alwaysOpen && !isOpen) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={handleOpen}
        className="flex w-full items-center justify-center rounded-xl border border-slate-200/60 px-4 py-3 text-sm font-medium text-slate-400 transition-[color,border-color,background-color] duration-150 hover:border-slate-300 hover:bg-slate-50/40 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#243044]/60 dark:text-slate-500 dark:hover:border-[#243044] dark:hover:bg-[#111827]/50 dark:hover:text-slate-200"
      >
        {labels.revealButton}
      </button>
    );
  }

  return (
    <div
      className={`rounded-xl border bg-white p-4 transition-[border-color,background-color] duration-150 dark:bg-[#0a0e1a] ${
        isFocused
          ? "border-slate-200 border-l-[3px] border-l-amber-500 dark:border-[#243044] dark:border-l-amber-400"
          : "border-slate-200 dark:border-[#243044]"
      }`}
    >
      <textarea
        id="add-concern-textarea"
        ref={textareaRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
          }
          if (e.key === "Escape") {
            handleCancel();
          }
        }}
        onFocus={() => {
          setIsFocused(true);
          onFocusChange?.(true);
        }}
        onBlur={() => {
          setIsFocused(false);
          onFocusChange?.(false);
        }}
        disabled={disabled}
        placeholder={labels.placeholder}
        rows={2}
        className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-amber-400 focus:outline-none focus:ring-0 disabled:cursor-not-allowed dark:border-[#243044] dark:bg-[#111827]/50 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-amber-500"
      />
      <div className="mt-2 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={handleCancel}
          className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-[#1a2234]"
        >
          {labels.cancel}
        </button>
        <Button
          type="button"
          variant="primary"
          size="sm"
          disabled={disabled || value.trim().length === 0}
          onClick={handleSubmit}
          className="text-xs font-medium"
        >
          {labels.submit}
        </Button>
      </div>

      {quickStartLabels && (quickStartsLoading || quickStarts.length > 0) ? (
        <div className="mt-3 border-t border-dashed border-slate-200 pt-3 dark:border-[#243044]">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
            {quickStartLabels.title}
          </p>
          {quickStartsLoading ? (
            <div className="mt-2 flex gap-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-7 w-20 animate-pulse rounded-full bg-slate-100 dark:bg-[#1a2234]"
                />
              ))}
            </div>
          ) : (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {quickStarts.map((concern) => (
                <button
                  key={concern.id}
                  type="button"
                  disabled={disabled}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onSelectQuickStart?.(concern)}
                  onMouseEnter={() => onHoverQuickStart?.(concern)}
                  onFocus={() => onHoverQuickStart?.(concern)}
                  className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-slate-400 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#243044] dark:bg-[#111827] dark:text-slate-300 dark:hover:border-slate-500 dark:hover:text-slate-100"
                >
                  {getLocalizedText(concern.name, concern.nameFR, locale).trim() || concern.name}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};

// ── Subcomponents ────────────────────────────────────
const ConcernWorkCard = ({
  draft: d,
  index: i,
  selectedConcernId,
  onSelectConcernId,
  focusedServiceId,
  onFocusServiceId,
  onDeleteConcern,
  onUpdateConcern,
  onDeleteService,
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
  autoEditServiceId,
  onUpdateLineItem,
  deleteConcernAria,
  deleteServiceAria,
  isDragActive,
  isDraggingService = false,
  dragDisabled,
  disabled,
  labels,
  suppressSelectionHighlight = false,
  onAddLaborFromPart,
  laborLookupLoadingIds,
}: ConcernWorkCardProps) => {
  const locale = useLocale();
  const prefersFrench = locale.startsWith("fr");
  const isSelected = selectedConcernId === d.id;
  const hasFocusedService = focusedServiceId != null;
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isEditingConcernTitle, setIsEditingConcernTitle] = useState(false);
  const [isEditingConcernNotes, setIsEditingConcernNotes] = useState(false);
  const localizedCategory = getLocalizedText(d.category, d.categoryFr, locale);
  const localizedNotes = getLocalizedText(d.notes, d.notesFr, locale);
  const displayCategory = localizedCategory === "—" ? "" : localizedCategory;
  const displayNotes = localizedNotes === "—" ? "" : localizedNotes;
  const [concernTitleDraft, setConcernTitleDraft] = useState(displayCategory);
  const [concernNotesDraft, setConcernNotesDraft] = useState(displayNotes);
  const stagedItems = useMemo(() => d.stagedCatalogItems ?? [], [d.stagedCatalogItems]);
  const groupedItems = useMemo(() => groupStagedItemsByService(stagedItems), [stagedItems]);
  const currencyFormatter = useMemo(
    () =>
      new Intl.NumberFormat(defaultLocale, {
        style: "currency",
        currency: getCurrencyCode(defaultLocale),
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    []
  );

  const { setNodeRef: setConcernDropRef, isOver: isConcernOver } = useDroppable({
    id: `concern-drop:${d.id}`,
  });
  const { setNodeRef: setHeaderDropRef, isOver: isHeaderOver } = useDroppable({
    id: `concern-header:${d.id}`,
  });
  const { setNodeRef: setAddServiceDropRef, isOver: isAddServiceOver } = useDroppable({
    id: `service-add:${d.id}`,
  });

  const scrollCardToTopOfScrollport = useCallback(() => {
    const el = sectionRef.current;
    if (!el) return;
    requestAnimationFrame(() => {
      el.scrollIntoView({ behavior: "smooth", block: "start", inline: "nearest" });
    });
  }, []);

  useEffect(() => {
    if (!isEditingConcernTitle) {
      setConcernTitleDraft(displayCategory);
    }
  }, [displayCategory, isEditingConcernTitle]);

  useEffect(() => {
    if (!isEditingConcernNotes) {
      setConcernNotesDraft(displayNotes);
    }
  }, [displayNotes, isEditingConcernNotes]);

  const commitConcernTitle = useCallback(() => {
    const fallback = displayCategory.trim() || `${labels.workSectionEyebrow} ${i + 1}`;
    const resolvedTitle = concernTitleDraft.trim() || fallback;
    const updates: Partial<RepairOrderConcernDraft> = prefersFrench
      ? { categoryFr: resolvedTitle }
      : { category: resolvedTitle };
    if (resolvedTitle !== displayCategory) {
      onUpdateConcern(d.id, updates);
    }
    setConcernTitleDraft(resolvedTitle);
    setIsEditingConcernTitle(false);
  }, [
    concernTitleDraft,
    displayCategory,
    d.id,
    i,
    labels.workSectionEyebrow,
    onUpdateConcern,
    prefersFrench,
  ]);

  const commitConcernNotes = useCallback(() => {
    const resolvedNotes = concernNotesDraft.trim();
    const updates: Partial<RepairOrderConcernDraft> = prefersFrench
      ? { notesFr: resolvedNotes }
      : { notes: resolvedNotes };
    if (resolvedNotes !== displayNotes) {
      onUpdateConcern(d.id, updates);
    }
    setConcernNotesDraft(resolvedNotes);
    setIsEditingConcernNotes(false);
  }, [concernNotesDraft, displayNotes, d.id, onUpdateConcern, prefersFrench]);

  const concernTypeLabelSelected =
    labels.concernTypeOptions[d.concernType] ?? d.concernType;
  const concernTypeMeasureRef = useRef<HTMLSpanElement>(null);
  const concernTypeSelectRef = useRef<HTMLSelectElement>(null);
  const [concernTypeSelectWidthPx, setConcernTypeSelectWidthPx] = useState<number | null>(
    null
  );

  useLayoutEffect(() => {
    const measureEl = concernTypeMeasureRef.current;
    const selectEl = concernTypeSelectRef.current;
    if (!measureEl || !selectEl) return;

    const measure = () => {
      const cs = getComputedStyle(selectEl);
      const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
      const horizontalBorder =
        parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth);
      const textAndPad = Math.ceil(measureEl.offsetWidth + padX + horizontalBorder);
      const minPx = 120; /* 7.5rem */
      setConcernTypeSelectWidthPx(Math.max(minPx, textAndPad));
    };

    measure();
    void document.fonts?.ready?.then(measure);
  }, [concernTypeLabelSelected]);

  return (
    <section
      ref={(node) => {
        sectionRef.current = node;
        setConcernDropRef(node);
      }}
      onClick={() => {
        if (disabled) return;
        if (isSelected) return;
        onSelectConcernId(d.id);
        onFocusServiceId(null);
      }}
      className={`scroll-mt-4 cursor-pointer overflow-hidden rounded-lg border border-slate-200 bg-white transition-[border-color,background-color] duration-150 dark:border-[#243044] dark:bg-[#0a0e1a] ${
        isConcernOver || isHeaderOver
          ? "border-violet-300 bg-violet-50/40 ring-2 ring-violet-500/15 dark:border-violet-500 dark:bg-violet-950/10"
          : isSelected && !suppressSelectionHighlight && !hasFocusedService
            ? "border-l-4 border-l-teal-700 dark:border-[#243044] dark:border-l-teal-500"
            : "hover:border-slate-300 dark:hover:border-[#243044]"
      }`}
      aria-labelledby={`ro-concern-${d.id}-title`}
    >
      <div
        ref={setHeaderDropRef}
        className="group/header flex items-start justify-between gap-2 bg-slate-900 px-4 py-3 dark:bg-[#0a0e1a]"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
            <span
              className="inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full border border-amber-400/50 bg-amber-500/20 px-1 font-mono text-xs font-bold tabular-nums text-amber-100 dark:border-amber-500/40 dark:bg-amber-500/25 dark:text-amber-200"
              aria-label={`${labels.workSectionEyebrow} ${i + 1}`}
            >
              {i + 1}
            </span>
            <div className="relative w-fit max-w-full shrink-0">
              <span
                ref={concernTypeMeasureRef}
                className="pointer-events-none invisible absolute left-0 top-0 whitespace-nowrap font-sans text-xs font-semibold uppercase tracking-wide"
                aria-hidden
              >
                {concernTypeLabelSelected}
              </span>
              <select
                ref={concernTypeSelectRef}
                id={`ro-concern-${d.id}-type`}
                value={d.concernType}
                disabled={disabled}
                aria-label={labels.concernTypeLabel}
                onClick={(event) => event.stopPropagation()}
                onPointerDown={(event) => event.stopPropagation()}
                onChange={(event) =>
                  onUpdateConcern(d.id, {
                    concernType: coerceConcernType(event.target.value),
                  })
                }
                style={
                  concernTypeSelectWidthPx != null
                    ? {
                        width: concernTypeSelectWidthPx,
                        maxWidth: "100%",
                      }
                    : { maxWidth: "100%" }
                }
                className="box-border h-7 min-w-[7.5rem] max-w-full cursor-pointer appearance-none rounded border border-slate-500 bg-slate-200 py-0 pl-2.5 pr-8 font-sans text-left text-xs font-semibold uppercase tracking-wide text-slate-700 shadow-sm transition-colors hover:border-slate-400 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 disabled:cursor-not-allowed disabled:opacity-50 dark:focus-visible:ring-offset-[#0a0e1a]"
              >
                {CONCERN_TYPE_VALUES.map((concernType) => (
                  <option key={concernType} value={concernType} className="bg-slate-800 text-slate-100">
                    {labels.concernTypeOptions[concernType] ?? concernType}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
                strokeWidth={2}
                aria-hidden
              />
            </div>
            <h3
              id={`ro-concern-${d.id}-title`}
              className="min-w-0 flex-1 basis-full text-base font-bold text-white sm:basis-0 dark:text-slate-100"
            >
              {isEditingConcernTitle ? (
                <input
                  autoFocus
                  type="text"
                  value={concernTitleDraft}
                  onClick={(event) => event.stopPropagation()}
                  onChange={(event) => setConcernTitleDraft(event.target.value)}
                  onBlur={commitConcernTitle}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      commitConcernTitle();
                    }
                    if (event.key === "Escape") {
                      setConcernTitleDraft(displayCategory);
                      setIsEditingConcernTitle(false);
                    }
                  }}
                  className="inline-block w-full min-w-0 max-w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-base font-bold text-slate-900 focus:border-slate-500 focus:outline-none dark:border-slate-600 dark:bg-[#111827] dark:text-slate-100"
                />
              ) : (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    onSelectConcernId(d.id);
                    onFocusServiceId(null);
                    scrollCardToTopOfScrollport();
                    setIsEditingConcernTitle(true);
                  }}
                  className="block w-full min-w-0 truncate text-left focus:outline-none disabled:cursor-not-allowed"
                >
                  {displayCategory.trim() || `${labels.workSectionEyebrow} ${i + 1}`}
                </button>
              )}
            </h3>
            {isHeaderOver && isDragActive ? (
              <p className="w-full basis-full text-xs font-medium text-violet-300 dark:text-violet-400">
                {labels.dragHoverHeaderHint}
              </p>
            ) : null}
          </div>
          {/* Description row — indented to align with the type pill */}
          <div className="mt-1.5 flex items-start gap-x-2">
            <span className="invisible inline-flex h-7 min-w-7 shrink-0 px-1" aria-hidden />
            <div className="min-w-0 flex-1">
              {d.isDescriptionLoading ? (
                <div className="h-3.5 w-48 animate-pulse rounded bg-slate-700/60 dark:bg-slate-600/40" />
              ) : isEditingConcernNotes ? (
                <textarea
                  autoFocus
                  value={concernNotesDraft}
                  rows={2}
                  onClick={(event) => event.stopPropagation()}
                  onChange={(event) => setConcernNotesDraft(event.target.value)}
                  onBlur={commitConcernNotes}
                  onKeyDown={(event) => {
                    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                      event.preventDefault();
                      commitConcernNotes();
                    }
                    if (event.key === "Escape") {
                      setConcernNotesDraft(displayNotes);
                      setIsEditingConcernNotes(false);
                    }
                  }}
                  className="w-full resize-none rounded-lg border border-slate-600 bg-slate-800 px-2 py-1.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-slate-400 focus:outline-none dark:border-slate-600 dark:bg-[#0a0e1a] dark:text-slate-100"
                />
              ) : (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    onSelectConcernId(d.id);
                    onFocusServiceId(null);
                    scrollCardToTopOfScrollport();
                    setIsEditingConcernNotes(true);
                  }}
                  className="block min-h-[1.25rem] w-full text-left text-sm font-normal leading-snug text-white transition-colors hover:text-slate-100 focus:outline-none disabled:cursor-not-allowed"
                >
                  {displayNotes.trim() || (
                    <span className="italic text-slate-500">{labels.addConcernNotesPlaceholder}</span>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
        <button
          type="button"
          disabled={disabled}
          onClick={(e) => {
            e.stopPropagation();
            onDeleteConcern(d.id);
          }}
          className="shrink-0 rounded p-1 text-slate-400 opacity-0 transition hover:bg-red-500/15 hover:text-red-300 group-hover/header:opacity-100 focus-visible:opacity-100 disabled:cursor-not-allowed dark:text-slate-500 dark:hover:bg-red-500/20 dark:hover:text-red-400"
          aria-label={deleteConcernAria}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      <div className="border-t border-slate-200/70 bg-slate-50 px-4 py-4 dark:border-[#243044] dark:bg-[#070c17]">
        {stagedItems.length > 0 ? (
        <div className="mt-0">
          <div className="flex flex-col gap-4">
            {groupedItems.services.map((group) => (
              <div key={group.service.clientLineId}>
                <ConcernStagedCatalogLine
                  staged={group.service}
                  serviceChildren={group.children}
                  focused={group.service.clientLineId === focusedServiceId}
                  autoEditTitle={group.service.clientLineId === autoEditServiceId}
                  onSelectService={(serviceId) => {
                    onSelectConcernId(d.id);
                    onFocusServiceId(serviceId);
                  }}
                  onUpdateLineItem={(lineId, updates) => onUpdateLineItem(d.id, lineId, updates)}
                  onDelete={(lineId) => onDeleteService(d.id, lineId)}
                  deleteAriaLabel={deleteServiceAria}
                  dragId={buildDragItemId(d.id, group.service.clientLineId)}
                  dropId={buildDropRowId(d.id, group.service.clientLineId)}
                  dragDisabled={dragDisabled}
                  isDraggingService={isDraggingService}
                  labels={labels.stagedLine}
                  dragHandleAriaLabel={labels.dragHandleAriaLabel}
                  nestedChildren={
                    group.children.length > 0 ? (
                      <>
                        {group.children.map((child, childIdx) => (
                          <ConcernStagedCatalogLine
                            key={child.clientLineId}
                            staged={child}
                            focused={child.clientLineId === focusedServiceId}
                            dragId={buildDragItemId(d.id, child.clientLineId)}
                            dropId={buildDropRowId(d.id, child.clientLineId)}
                            dragDisabled={dragDisabled}
                            labels={labels.stagedLine}
                            dragHandleAriaLabel={labels.dragHandleAriaLabel}
                            onDelete={(lineId) => onDeleteService(d.id, lineId)}
                            deleteAriaLabel={deleteServiceAria}
                            onUpdateLineItem={(lineId, updates) => onUpdateLineItem(d.id, lineId, updates)}
                            onAddLaborFromPart={
                              onAddLaborFromPart
                                ? (lineId) => onAddLaborFromPart(d.id, lineId)
                                : undefined
                            }
                            isLaborLookupPending={laborLookupLoadingIds?.has(child.clientLineId) ?? false}
                            nestedListRowIndex={childIdx}
                          />
                        ))}
                      </>
                    ) : null
                  }
                  addRowSlot={
                    group.service.clientLineId === focusedServiceId ? (
                      <ServiceAddLineRow
                        ref={(node) => registerAddRowInputRef(group.service.clientLineId, node)}
                        serviceName={getLocalizedText(group.service.title, group.service.titleFr, locale)}
                        query={lineItemSearchByService[group.service.clientLineId] ?? ""}
                        rows={lineItemSearchRows}
                        loading={lineItemSearchLoading}
                        errorMessage={lineItemSearchError}
                        typeFilter={lineItemTypeFilterByService[group.service.clientLineId] ?? "all"}
                        labels={{
                          placeholder: labels.addLineRowPlaceholder,
                          cmdkHint: labels.addLineCmdkHint,
                          typeToSearchHint: labels.addLineTypeToSearchHint,
                          chipAll: labels.addLineChipAll,
                          chipParts: labels.addLineChipParts,
                          chipLabor: labels.addLineChipLabor,
                          chipFees: labels.addLineChipFees,
                          chipDiscounts: labels.addLineChipDiscounts,
                          chipPartLookup: labels.addLineChipPartLookup,
                          openFullPicker: labels.addLineOpenFullPicker,
                          searchError: labels.addLineSearchError,
                          addTireQuote: labels.addOverflowAddTireQuote,
                          addTireStorage: labels.addOverflowAddTireStorage,
                          addDiscount: labels.addOverflowAddDiscount,
                          addRoFee: labels.addOverflowAddRoFee,
                          comingSoon: labels.addOverflowComingSoon,
                          onHand: (qty) => labels.addLineOnHand.replace("{qty}", qty.toString()),
                        }}
                        onFocus={() => {
                          onSelectConcernId(d.id);
                          onAddRowFocus(d.id, group.service.clientLineId);
                        }}
                        onQueryChange={(nextQuery) =>
                          onLineItemSearchQueryChange(group.service.clientLineId, nextQuery)
                        }
                        onPick={(row) => onPickLineItem(d.id, group.service.clientLineId, row)}
                        onTypeFilterChange={(nextFilter) =>
                          onLineItemTypeFilterChange(group.service.clientLineId, nextFilter)
                        }
                        onOpenPalette={(via) =>
                          onOpenAddPalette(d.id, group.service.clientLineId, via)
                        }
                        onOpenTireQuote={() => onOpenServiceTireQuote(d.id, group.service.clientLineId)}
                        onOpenPartLookup={() => onOpenServicePartLookup(d.id, group.service.clientLineId)}
                        onOverflowOpen={() => onOverflowOpen(d.id, group.service.clientLineId)}
                        onOverflowPick={(action) =>
                          onOverflowPick(d.id, group.service.clientLineId, action)
                        }
                      />
                    ) : null
                  }
                />
              </div>
            ))}

            {groupedItems.unassigned.length > 0 ? (
              <div className="ml-5 space-y-1.5 rounded-lg border border-amber-200/80 bg-amber-50/50 p-2 dark:border-amber-900/50 dark:bg-amber-950/10">
                <div className="mb-1">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-800 dark:text-amber-300">
                    {labels.unassignedItemsHeading}
                  </p>
                  <p className="text-xs text-amber-700/90 dark:text-amber-300/80">{labels.unassignedItemsHint}</p>
                </div>
                {groupedItems.unassigned.map((item) => (
                  <ConcernStagedCatalogLine
                    key={item.clientLineId}
                    staged={item}
                    focused={item.clientLineId === focusedServiceId}
                    dragId={buildDragItemId(d.id, item.clientLineId)}
                    dropId={buildDropRowId(d.id, item.clientLineId)}
                    dragDisabled={dragDisabled}
                    labels={labels.stagedLine}
                    dragHandleAriaLabel={labels.dragHandleAriaLabel}
                    onDelete={(lineId) => onDeleteService(d.id, lineId)}
                    deleteAriaLabel={deleteServiceAria}
                    onUpdateLineItem={(lineId, updates) => onUpdateLineItem(d.id, lineId, updates)}
                    onAddLaborFromPart={
                      onAddLaborFromPart ? (lineId) => onAddLaborFromPart(d.id, lineId) : undefined
                    }
                    isLaborLookupPending={laborLookupLoadingIds?.has(item.clientLineId) ?? false}
                  />
                ))}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
      <div
        ref={setAddServiceDropRef}
        className={`mt-3 inline-flex w-fit items-center justify-start rounded-lg transition-[color,border-color,background-color] duration-150 ${
          isAddServiceOver
            ? "border border-dashed border-slate-400 bg-slate-50/80 text-slate-700 dark:border-slate-500 dark:bg-[#111827]/80 dark:text-slate-200"
            : isDragActive
              ? "border border-dashed border-slate-300 text-slate-500 dark:border-[#243044] dark:text-slate-400"
              : "border border-transparent text-slate-400 dark:text-slate-500"
        }`}
      >
        <ServiceActionMenu
          disabled={disabled}
          searchQuery={serviceSearchQuery}
          labels={{
            serviceInlineSearchPlaceholder: labels.serviceInlineSearchPlaceholder,
            serviceMenuSearchServices: labels.serviceMenuSearchServices,
            serviceMenuBlankService: labels.serviceMenuBlankService,
            serviceMenuTireQuote: labels.serviceMenuTireQuote,
          }}
          onSearchQueryChange={(query) => {
            onSelectConcernId(d.id);
            onFocusServiceId(null);
            onSearchServiceQueryChange(d.id, query);
          }}
          onSearchServices={() => {
            onSelectConcernId(d.id);
            onFocusServiceId(null);
            onSearchServiceSubmit(d.id);
          }}
          onAddBlankService={() => {
            onSelectConcernId(d.id);
            onFocusServiceId(null);
            scrollCardToTopOfScrollport();
            onAddBlankService(d.id);
          }}
          onOpenTireQuote={() => {
            onSelectConcernId(d.id);
            onFocusServiceId(null);
            scrollCardToTopOfScrollport();
            onOpenTireQuote(d.id);
          }}
        />
      </div>
      {serviceSearchQuery.trim().length >= 2 ? (
        <div className="mt-2 rounded-xl border border-slate-200 bg-white p-2 dark:border-[#243044] dark:bg-[#111827]">
          {serviceSearchLoading ? (
            <p className="px-2 py-2 text-xs text-slate-500 dark:text-slate-400">{labels.serviceSearchLoading}</p>
          ) : serviceSearchError ? (
            <p className="px-2 py-2 text-xs text-red-600 dark:text-red-400">{serviceSearchError}</p>
          ) : serviceSearchRows.length === 0 ? (
            <p className="px-2 py-2 text-xs text-slate-500 dark:text-slate-400">{labels.serviceSearchEmpty}</p>
          ) : (
            <div className="space-y-1.5">
              {serviceSearchRows.map((service) => (
                <button
                  key={service._id}
                  type="button"
                  onClick={() => onPickSearchService(d.id, service)}
                  className="flex w-full items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2 text-left transition-colors hover:border-slate-300 hover:bg-slate-100 dark:border-[#243044] dark:bg-[#111827]/60 dark:hover:border-slate-500 dark:hover:bg-[#1a2234]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {service.title?.trim() || service._id}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {typeof service.itemCount === "number" ? `${service.itemCount.toString()} items` : "0 items"}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {currencyFormatter.format(service.serviceTotal?.total ?? 0)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : null}
      </div>
    </section>
  );
};

interface CreateRepairOrderPaperCanvasProps {
  mode: PaperCanvasMode;
  drafts: RepairOrderConcernDraft[];
  intakeTopCatalogConcerns?: ConcernCatalogRecord[];
  intakeTopCatalogConcernsLoading?: boolean;
  onSelectIntakeTopCatalogConcern?: (concern: ConcernCatalogRecord) => void;
  onHoverIntakeTopCatalogConcern?: (concern: ConcernCatalogRecord) => void;
  workTopCatalogConcerns?: ConcernCatalogRecord[];
  workTopCatalogConcernsLoading?: boolean;
  onSelectWorkTopCatalogConcern?: (concern: ConcernCatalogRecord) => void;
  onHoverWorkTopCatalogConcern?: (concern: ConcernCatalogRecord) => void;
  parsePending: boolean;
  parsingLabel: string;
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
  deleteConcernAria: string;
  deleteServiceAria: string;
  onSubmitConcernText: (text: string) => void;
  onAddConcernComposerOpenChange?: (isOpen: boolean) => void;
  onAddConcernComposerFocusChange?: (isFocused: boolean) => void;
  suppressConcernSelectionHighlight?: boolean;
  onAddLaborFromPart?: (draftId: string, lineId: string) => void;
  laborLookupLoadingIds?: Set<string>;
  isDragActive: boolean;
  /** When an existing service line is dragged, service rows show before/after reorder targets only. */
  isServiceDragActive?: boolean;
  shellPending: boolean;
  disableEdits: boolean;
  labels: {
    placeholderLines: string;
    concernsIntakeEyebrow: string;
    concernsIntakeTitle: string;
    concernsIntakeHint: string;
    concernsIntakeTopCatalogTitle: string;
    concernsIntakeTopCatalogHint: string;
    concernsIntakeTopCatalogEmpty: string;
    concernsIntakeTopCatalogLoading: string;
    workEmptyState: string;
    workSectionEyebrow: string;
    concernBadge: string;
    serviceInlineSearchPlaceholder: string;
    serviceMenuSearchServices: string;
    serviceMenuBlankService: string;
    serviceMenuTireQuote: string;
    serviceSearchLoading: string;
    serviceSearchEmpty: string;
    addLineRowPlaceholder: string;
    addLineCmdkHint: string;
    addLineTypeToSearchHint: string;
    addLineChipAll: string;
    addLineChipParts: string;
    addLineChipLabor: string;
    addLineChipFees: string;
    addLineChipDiscounts: string;
    addLineChipPartLookup: string;
    addLineOpenFullPicker: string;
    addLineSearchError: string;
    addLineOnHand: string;
    addOverflowAddTireQuote: string;
    addOverflowAddTireStorage: string;
    addOverflowAddDiscount: string;
    addOverflowAddRoFee: string;
    addOverflowComingSoon: string;
    unassignedItemsHeading: string;
    unassignedItemsHint: string;
    addConcernRevealButton: string;
    addConcernCancel: string;
    addConcernSubmit: string;
    addConcernNotesPlaceholder: string;
    concernTypeLabel: string;
    concernTypeOptions: Record<string, string>;
    dropTargetHint: string;
    dragHoverHeaderHint: string;
    dragHandleAriaLabel: string;
    stagedLine: ConcernStagedCatalogLineLabels;
  };
}

export function CreateRepairOrderPaperCanvas({
  mode,
  drafts,
  intakeTopCatalogConcerns = [],
  intakeTopCatalogConcernsLoading = false,
  onSelectIntakeTopCatalogConcern,
  onHoverIntakeTopCatalogConcern,
  workTopCatalogConcerns = [],
  workTopCatalogConcernsLoading = false,
  onSelectWorkTopCatalogConcern,
  onHoverWorkTopCatalogConcern,
  parsePending,
  parsingLabel,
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
  deleteConcernAria,
  deleteServiceAria,
  onSubmitConcernText,
  onAddConcernComposerOpenChange,
  onAddConcernComposerFocusChange,
  suppressConcernSelectionHighlight = false,
  onAddLaborFromPart,
  laborLookupLoadingIds,
  isDragActive,
  isServiceDragActive = false,
  shellPending,
  disableEdits,
  labels,
}: CreateRepairOrderPaperCanvasProps) {
  const locale = useLocale();
  const disabled = shellPending || disableEdits;

  const addConcernLabels = useMemo(
    () => ({
      revealButton: labels.addConcernRevealButton,
      placeholder: labels.addConcernNotesPlaceholder,
      submit: labels.addConcernSubmit,
      cancel: labels.addConcernCancel,
    }),
    [labels]
  );

  const quickStartLabels = useMemo(
    () => ({
      title: labels.concernsIntakeTopCatalogTitle,
      hint: labels.concernsIntakeTopCatalogHint,
      empty: labels.concernsIntakeTopCatalogEmpty,
      loading: labels.concernsIntakeTopCatalogLoading,
    }),
    [labels]
  );

  if (mode === "placeholder") {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/40 p-4 dark:border-[#1a2234] dark:bg-[#111827]/40">
        <p className="text-center text-xs text-slate-400 dark:text-slate-500">{labels.placeholderLines}</p>
        <div className="mx-auto mt-6 max-w-md space-y-2">
          <div className="h-2 rounded-full bg-slate-200/80 dark:bg-[#1a2234]" />
          <div className="h-2 rounded-full bg-slate-200/60 dark:bg-[#1a2234]/80" />
          <div className="h-2 w-2/3 rounded-full bg-slate-200/40 dark:bg-[#1a2234]/60" />
        </div>
      </div>
    );
  }

  if (mode === "concerns_intake") {
    return (
      <div className="space-y-3">
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-[#243044] dark:bg-[#0a0e1a]">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
            {labels.concernsIntakeEyebrow}
          </p>
          <h3 className="mt-2 text-base font-semibold text-slate-900 dark:text-slate-50">
            {labels.concernsIntakeTitle}
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{labels.concernsIntakeHint}</p>

          <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 dark:border-[#243044] dark:bg-[#111827]/50">
            <AddConcernInput
              onSubmit={onSubmitConcernText}
              disabled={disabled}
              alwaysOpen
              onOpenChange={onAddConcernComposerOpenChange}
              onFocusChange={onAddConcernComposerFocusChange}
              labels={addConcernLabels}
            />
          </div>

          {parsePending ? (
            <div className="mt-4 flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 dark:bg-[#1a2234]" role="status" aria-label={parsingLabel}>
              <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-600 border-t-transparent dark:border-slate-400 dark:border-t-transparent" />
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{parsingLabel}</p>
            </div>
          ) : (
            <div className="mt-4 border-t border-dashed border-slate-200 pt-4 dark:border-[#243044]">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                {labels.concernsIntakeTopCatalogTitle}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {labels.concernsIntakeTopCatalogHint}
              </p>
              {intakeTopCatalogConcernsLoading ? (
                <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                  {labels.concernsIntakeTopCatalogLoading}
                </p>
              ) : intakeTopCatalogConcerns.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {intakeTopCatalogConcerns.map((concern) => (
                    <button
                      key={concern.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => onSelectIntakeTopCatalogConcern?.(concern)}
                      onMouseEnter={() => onHoverIntakeTopCatalogConcern?.(concern)}
                      onFocus={() => onHoverIntakeTopCatalogConcern?.(concern)}
                      className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-400 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#243044] dark:bg-[#111827] dark:text-slate-300 dark:hover:border-slate-500 dark:hover:text-slate-100"
                    >
                      {getLocalizedText(concern.name, concern.nameFR, locale).trim() || concern.name}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                  {labels.concernsIntakeTopCatalogEmpty}
                </p>
              )}
            </div>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {drafts.length === 0 ? (
        <section className="rounded-xl border border-dashed border-slate-200 bg-slate-50/40 p-6 text-center dark:border-[#243044] dark:bg-[#111827]/40">
          <p className="text-sm text-slate-600 dark:text-slate-400">{labels.workEmptyState}</p>
        </section>
      ) : (
        drafts.map((d, i) => (
          <div
            key={d.id}
            className={i > 0 ? "border-t-2 border-slate-200 pt-5 dark:border-[#243044]" : undefined}
          >
            <ConcernWorkCard
              draft={d}
              index={i}
              selectedConcernId={selectedConcernId}
              onSelectConcernId={onSelectConcernId}
              focusedServiceId={focusedServiceId}
              onFocusServiceId={onFocusServiceId}
              onDeleteConcern={onDeleteConcern}
              onUpdateConcern={onUpdateConcern}
              onDeleteService={onDeleteService}
              serviceSearchQuery={serviceSearchConcernId === d.id ? serviceSearchQuery : ""}
              onSearchServiceQueryChange={onSearchServiceQueryChange}
              onSearchServiceSubmit={onSearchServiceSubmit}
              serviceSearchRows={serviceSearchConcernId === d.id ? serviceSearchRows : []}
              serviceSearchLoading={serviceSearchConcernId === d.id ? serviceSearchLoading : false}
              serviceSearchError={serviceSearchConcernId === d.id ? serviceSearchError : null}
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
              deleteConcernAria={deleteConcernAria}
              deleteServiceAria={deleteServiceAria}
              isDragActive={isDragActive}
              isDraggingService={isServiceDragActive}
              dragDisabled={disabled}
              disabled={disabled}
              labels={labels}
              suppressSelectionHighlight={suppressConcernSelectionHighlight}
              onAddLaborFromPart={onAddLaborFromPart}
              laborLookupLoadingIds={laborLookupLoadingIds}
            />
          </div>
        ))
      )}

      {parsePending ? (
        <div className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 dark:bg-[#1a2234]" role="status" aria-label={parsingLabel}>
          <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-600 border-t-transparent dark:border-slate-400 dark:border-t-transparent" />
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{parsingLabel}</p>
        </div>
      ) : null}
      <AddConcernInput
        onSubmit={onSubmitConcernText}
        disabled={disabled}
        onOpenChange={onAddConcernComposerOpenChange}
        onFocusChange={onAddConcernComposerFocusChange}
        quickStarts={workTopCatalogConcerns}
        quickStartsLoading={workTopCatalogConcernsLoading}
        onSelectQuickStart={onSelectWorkTopCatalogConcern}
        onHoverQuickStart={onHoverWorkTopCatalogConcern}
        quickStartLabels={quickStartLabels}
        labels={addConcernLabels}
      />
    </div>
  );
}
