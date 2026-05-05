"use client"; // Client: expandable breakdown + currency formatting + drag interactions

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { ChevronDown, ChevronRight, Clock, GripVertical, Loader2, Trash2 } from "lucide-react";
import { useLocale } from "next-intl";

import { defaultLocale, getCurrencyCode } from "@/i18n/config";
import { cn } from "@/shared/lib/cn";
import { getLocalizedText } from "@/shared/lib/get-localized-text";

import {
  getCatalogKindColors,
  getCatalogKindForStagedLinePill,
  getCatalogKindIcon,
} from "../lib/repair-order-item-identity";
import type { ConcernStagedCatalogItem } from "../lib/repair-order-concern-draft";

// ── Types ────────────────────────────────────────────

export interface ConcernStagedCatalogLineLabels {
  expandServiceDetails: string;
  collapseServiceDetails: string;
  includedItemsHeading: string;
  columnItem: string;
  columnQty: string;
  columnEach: string;
  columnSubtotal: string;
  discountLabel: string;
  discountPercent: string;
  discountDollar: string;
  addDiscount: string;
  removeDiscount: string;
  columnTaxable: string;
  taxableYes: string;
  taxableNo: string;
  totalLabelParts: string;
  totalLabelLabor: string;
  totalLabelTax: string;
  totalLabelTotal: string;
  stagedSaving: string;
  stagedSynced: string;
  stagedError: string;
  serviceBadge: string;
  lineItemBadge: string;
  kindService: string;
  kindPartLookup: string;
  kindLabor: string;
  kindPart: string;
  kindTire: string;
  kindDiscount: string;
  kindBundle: string;
  kindInspection: string;
  kindOther: string;
  laborLookupTriggerTooltip: string;
  laborLookupPendingMessages: string[];
  dragHoverServiceHint: string;
}

interface ConcernStagedCatalogLineProps {
  staged: ConcernStagedCatalogItem;
  serviceChildren?: ConcernStagedCatalogItem[];
  focused?: boolean;
  onSelectService?: (id: string) => void;
  onUpdateLineItem?: (
    id: string,
    updates: Partial<
      Pick<
        ConcernStagedCatalogItem,
        "quantity" | "unitPrice" | "title" | "titleFr" | "isTaxable" | "discountType" | "discountValue"
      >
    >
  ) => void;
  onDelete?: (id: string) => void;
  deleteAriaLabel?: string;
  dragId?: string;
  dropId?: string;
  dragDisabled?: boolean;
  labels: ConcernStagedCatalogLineLabels;
  dragHandleAriaLabel?: string;
  nestedChildren?: ReactNode;
  addRowSlot?: ReactNode;
  autoEditTitle?: boolean;
  onAddLaborFromPart?: (clientLineId: string) => void;
  isLaborLookupPending?: boolean;
  /** When true, an existing service is being dragged — service rows use before/after reorder zones only. */
  isDraggingService?: boolean;
  /** Zero-based index among sibling line-items under a service (drives zebra striping). */
  nestedListRowIndex?: number;
}

// ── Component ────────────────────────────────────────

export const ConcernStagedCatalogLine = ({
  staged: s,
  serviceChildren = [],
  focused = false,
  onSelectService,
  onUpdateLineItem,
  onDelete,
  deleteAriaLabel,
  dragId,
  dropId,
  dragDisabled = false,
  labels,
  dragHandleAriaLabel,
  nestedChildren,
  addRowSlot,
  autoEditTitle = false,
  onAddLaborFromPart,
  isLaborLookupPending = false,
  isDraggingService = false,
  nestedListRowIndex,
}: ConcernStagedCatalogLineProps) => {
  const locale = useLocale();
  const prefersFrench = locale.startsWith("fr");
  const localizedTitleRaw = getLocalizedText(s.title, s.titleFr, locale);
  const localizedTitle = localizedTitleRaw === "—" ? s.title : localizedTitleRaw;
  const lineItemGridColumns = "sm:grid-cols-[4.5rem_minmax(0,1fr)_6.25rem_7rem_4.5rem_7rem_2rem]";
  const isService = s.catalogKind === "service";
  const nestedCount = Array.isArray(nestedChildren) ? nestedChildren.length : nestedChildren ? 1 : 0;
  const hasLines = nestedCount > 0;
  const [expanded, setExpanded] = useState(() => isService && hasLines);
  const previousNestedCountRef = useRef(nestedCount);
  const [pulseTime, setPulseTime] = useState(() => Date.now());
  // Auto-expand a service when its first nested line item arrives (e.g. via drop).
  // Only fires on the empty → non-empty transition so a manual collapse is respected.
  useEffect(() => {
    const previous = previousNestedCountRef.current;
    if (isService && previous === 0 && nestedCount > 0) {
      setExpanded(true);
    }
    previousNestedCountRef.current = nestedCount;
  }, [isService, nestedCount]);
  useEffect(() => {
    if (isService && focused) {
      setExpanded(true);
    }
  }, [focused, isService]);
  const [isEditingServiceTitle, setIsEditingServiceTitle] = useState(false);
  const [serviceTitleDraft, setServiceTitleDraft] = useState(localizedTitle);
  const [isDiscountEditorOpen, setIsDiscountEditorOpen] = useState(() => (s.discountValue ?? 0) > 0);
  const serviceTitleInputRef = useRef<HTMLInputElement | null>(null);
  const autoEditConsumedRef = useRef(false);
  const draggable = useDraggable({
    id: dragId ?? `line-item:${s.clientLineId}`,
    disabled: dragDisabled,
  });
  const fallbackRowDropId = dropId ?? `line-item-drop:${s.clientLineId}`;
  // Service rows: whole-row accepts non-service drops into the service;
  // when reordering another service, use before/after edge zones instead.
  // Non-service rows always use edge zones for before/after insertion.
  const droppable = useDroppable({
    id: fallbackRowDropId,
    disabled: !isService || isDraggingService,
  });
  const beforeDroppable = useDroppable({
    id: `${fallbackRowDropId}:before`,
    disabled: isService && !isDraggingService,
  });
  const afterDroppable = useDroppable({
    id: `${fallbackRowDropId}:after`,
    disabled: isService && !isDraggingService,
  });

  const setNodeRef = (node: HTMLElement | null) => {
    draggable.setNodeRef(node);
    droppable.setNodeRef(node);
  };
  const dragActivatorRef = draggable.setActivatorNodeRef;
  const dragListeners = draggable.listeners;
  const dragAttributes = draggable.attributes;

  const errorLabel = s.saveStatus === "error" ? labels.stagedError : null;
  const quantity = s.quantity ?? 1;
  const unitPrice = s.unitPrice ?? 0;
  const lineSubtotal = quantity * unitPrice;
  const discountType = s.discountType ?? "percentage";
  const discountValue = Math.max(0, s.discountValue ?? 0);
  const isTaxable = s.isTaxable ?? true;
  const pillKind = getCatalogKindForStagedLinePill(s);
  const PillIcon = getCatalogKindIcon(pillKind);
  const pillColors = getCatalogKindColors(pillKind);
  const isFeeLine = s.catalogKind === "other" && s.lineItemType === "hazmatFee";
  const isDiscountLine = s.catalogKind === "other" && s.lineItemType === "discount";
  const hasDiscount = !isDiscountLine && discountValue > 0;
  const discountAmount =
    discountType === "percentage"
      ? (lineSubtotal * Math.min(discountValue, 100)) / 100
      : Math.min(discountValue, lineSubtotal);
  const discountedSubtotal = Math.max(0, lineSubtotal - discountAmount);
  const feeKindLabel = prefersFrench ? "Frais" : "Fee";
  const kindLabel =
    isFeeLine
      ? feeKindLabel
      : isDiscountLine
        ? labels.kindDiscount
        : s.catalogKind === "service"
          ? labels.kindService
          : s.catalogKind === "partLookup"
            ? labels.kindPartLookup
            : s.catalogKind === "labor"
              ? labels.kindLabor
              : s.catalogKind === "part"
                ? labels.kindPart
                : s.catalogKind === "tire"
                  ? labels.kindTire
                  : s.catalogKind === "bundle"
                    ? labels.kindBundle
                    : s.catalogKind === "inspection"
                      ? labels.kindInspection
                      : labels.kindOther;
  const currencyFormatter = new Intl.NumberFormat(defaultLocale, {
    style: "currency",
    currency: getCurrencyCode(defaultLocale),
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const showLaborLookup =
    typeof onAddLaborFromPart === "function" &&
    (s.catalogKind === "partLookup" || s.catalogKind === "part") &&
    typeof s.partTerminologyID === "string" &&
    s.partTerminologyID.trim().length > 0;

  const laborPendingMessages = labels.laborLookupPendingMessages;
  const laborPendingCount = laborPendingMessages.length;
  const [laborPendingStepIndex, setLaborPendingStepIndex] = useState(0);

  useEffect(() => {
    if (!isLaborLookupPending || laborPendingCount === 0) {
      setLaborPendingStepIndex(0);
      return;
    }
    setLaborPendingStepIndex(0);
    const id = window.setInterval(() => {
      setLaborPendingStepIndex((i) => (i + 1) % laborPendingCount);
    }, 2200);
    return () => window.clearInterval(id);
  }, [isLaborLookupPending, laborPendingCount]);

  const derivedPartTotal = serviceChildren.reduce((sum, item) => {
    if (item.catalogKind === "labor") return sum;
    return sum + (item.quantity ?? 1) * (item.unitPrice ?? 0);
  }, 0);
  const derivedLaborTotal = serviceChildren.reduce((sum, item) => {
    if (item.catalogKind !== "labor") return sum;
    return sum + (item.quantity ?? 1) * (item.unitPrice ?? 0);
  }, 0);
  const partTotal = s.serviceTotal?.part ?? derivedPartTotal;
  const laborTotal = s.serviceTotal?.labor ?? derivedLaborTotal;
  const taxTotal = s.serviceTotal?.taxAmt ?? 0;
  const serviceTotal = s.serviceTotal?.total ?? partTotal + laborTotal + taxTotal;

  useEffect(() => {
    if (!isEditingServiceTitle) {
      setServiceTitleDraft(localizedTitle);
    }
  }, [isEditingServiceTitle, localizedTitle]);

  useEffect(() => {
    if (!isEditingServiceTitle) return;
    serviceTitleInputRef.current?.focus();
    serviceTitleInputRef.current?.select();
  }, [isEditingServiceTitle]);

  useEffect(() => {
    if (!isService) return;

    if (!autoEditTitle) {
      autoEditConsumedRef.current = false;
      return;
    }

    if (autoEditConsumedRef.current || isEditingServiceTitle) return;
    autoEditConsumedRef.current = true;
    setIsEditingServiceTitle(true);
  }, [autoEditTitle, isEditingServiceTitle, isService]);

  useEffect(() => {
    if (hasDiscount) {
      setIsDiscountEditorOpen(true);
    }
  }, [hasDiscount]);

  useEffect(() => {
    if (typeof s.pulseUntil !== "number") return;

    const remainingMs = s.pulseUntil - Date.now();
    if (remainingMs <= 0) {
      setPulseTime(Date.now());
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setPulseTime(Date.now());
    }, remainingMs);

    return () => window.clearTimeout(timeoutId);
  }, [s.pulseUntil]);

  const commitServiceTitle = () => {
    const nextTitle = serviceTitleDraft.trim();
    const fallbackTitle = localizedTitle.trim();
    const resolvedTitle = nextTitle.length > 0 ? nextTitle : fallbackTitle;
    if (resolvedTitle !== localizedTitle && onUpdateLineItem) {
      onUpdateLineItem(
        s.clientLineId,
        prefersFrench ? { titleFr: resolvedTitle } : { title: resolvedTitle }
      );
    }
    setServiceTitleDraft(resolvedTitle);
    setIsEditingServiceTitle(false);
  };

  const nestedStripeClass =
    !isService && typeof nestedListRowIndex === "number" && nestedListRowIndex % 2 === 1
      ? "bg-slate-50/70 dark:bg-[#1a2234]/80"
      : !isService
        ? "bg-white dark:bg-[#111827]/40"
        : "";

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: draggable.transform ? CSS.Translate.toString(draggable.transform) : undefined,
      }}
      className={`group relative list-none border transition-[border-color,background-color,box-shadow] duration-150 ${
        isService
          ? "overflow-hidden rounded-xl border-slate-200/95 bg-slate-100 shadow-xs dark:border-[#243044] dark:bg-[#111827]"
          : `rounded-lg border-slate-100 ${nestedStripeClass}`
      } ${
        focused
          ? "border-slate-400 border-l-4 border-l-teal-700 dark:border-[#243044] dark:border-l-teal-500"
          : ""
      } ${
        isService && droppable.isOver && !isDraggingService
          ? "border-violet-400 ring-2 ring-violet-500/25 dark:border-violet-500"
          : ""
      } ${draggable.isDragging ? "opacity-70" : ""} ${isService ? "cursor-pointer" : ""} ${
        typeof s.pulseUntil === "number" && s.pulseUntil > pulseTime
          ? "ring-2 ring-teal-500/35 dark:ring-teal-400/35"
          : ""
      }`}
    >
      {!isService || isDraggingService ? (
        <>
          <div
            ref={beforeDroppable.setNodeRef}
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-1/2"
          />
          <div
            ref={afterDroppable.setNodeRef}
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-1/2"
          />
          {beforeDroppable.isOver ? (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-1 -top-[3px] z-20 h-[3px] rounded-full bg-[#D4A017] shadow-[0_0_0_2px_rgba(212,160,23,0.25),0_0_10px_2px_rgba(212,160,23,0.6)] dark:bg-[#E5B832] dark:shadow-[0_0_0_2px_rgba(229,184,50,0.25),0_0_12px_3px_rgba(229,184,50,0.55)]"
            />
          ) : null}
          {afterDroppable.isOver ? (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-1 -bottom-[3px] z-20 h-[3px] rounded-full bg-[#D4A017] shadow-[0_0_0_2px_rgba(212,160,23,0.25),0_0_10px_2px_rgba(212,160,23,0.6)] dark:bg-[#E5B832] dark:shadow-[0_0_0_2px_rgba(229,184,50,0.25),0_0_12px_3px_rgba(229,184,50,0.55)]"
            />
          ) : null}
        </>
      ) : null}
      <div className={`text-sm text-slate-700 dark:text-slate-300 ${isService ? "px-0 py-0" : "px-3 py-2"}`}>
        {isService ? (
          <div
            className="flex items-center gap-3 rounded-t-xl border-b border-slate-300/55 bg-slate-200/40 px-4 py-3 dark:border-[#243044] dark:bg-[#1a2234]"
            onClick={(event) => {
              event.stopPropagation();
              if (onSelectService) {
                onSelectService(s.clientLineId);
              }
            }}
          >
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <button
                ref={dragActivatorRef}
                type="button"
                {...dragListeners}
                {...dragAttributes}
                disabled={dragDisabled}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center self-center rounded-md text-slate-400 transition hover:bg-slate-200/80 hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-30 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-slate-100"
                aria-label={dragHandleAriaLabel}
              >
                <GripVertical className="h-3.5 w-3.5" />
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-2">
                  <span
                    aria-hidden
                    className={`inline-flex h-7 shrink-0 items-center gap-1 rounded-full border px-1.5 text-[10px] font-medium leading-none ${getCatalogKindColors("service")}`}
                  >
                    <PillIcon className="h-2.5 w-2.5" strokeWidth={1.5} />
                    {labels.kindService}
                  </span>
                  <div className="min-w-0 flex min-h-[28px] flex-1 basis-[min(100%,14rem)] items-center sm:basis-auto">
                    {isEditingServiceTitle ? (
                      <input
                        ref={serviceTitleInputRef}
                        type="text"
                        value={serviceTitleDraft}
                        onClick={(event) => event.stopPropagation()}
                        onChange={(event) => setServiceTitleDraft(event.target.value)}
                        onBlur={commitServiceTitle}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            event.preventDefault();
                            commitServiceTitle();
                          }
                          if (event.key === "Escape") {
                            setServiceTitleDraft(localizedTitle);
                            setIsEditingServiceTitle(false);
                          }
                        }}
                        className="min-w-0 w-full max-w-xl rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-base font-bold text-slate-900 focus:border-slate-500 focus:outline-none dark:border-[#243044] dark:bg-[#111827] dark:text-slate-100"
                      />
                    ) : onSelectService ? (
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          onSelectService(s.clientLineId);
                        }}
                        onDoubleClick={(event) => {
                          event.stopPropagation();
                          setIsEditingServiceTitle(true);
                        }}
                        className="min-w-0 max-w-full text-left text-base font-bold leading-snug text-slate-900 transition-colors hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 dark:text-slate-100 dark:hover:text-slate-200 dark:focus-visible:ring-slate-500 dark:focus-visible:ring-offset-[#0a0e1a]"
                      >
                        <span className="block truncate">{localizedTitle}</span>
                      </button>
                    ) : (
                      <span className="block min-w-0 truncate text-base font-bold leading-snug text-slate-900 dark:text-slate-100">
                        {localizedTitle}
                      </span>
                    )}
                  </div>
                  {errorLabel ? (
                    <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-xs font-medium uppercase tracking-[0.16em] text-red-600 dark:bg-[#0a0e1a] dark:text-red-400">
                      {errorLabel}
                    </span>
                  ) : null}
                  {isService && droppable.isOver && !isDraggingService ? (
                    <span className="shrink-0 text-xs font-medium text-violet-600 sm:ml-auto dark:text-violet-400">
                      {labels.dragHoverServiceHint}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {hasLines ? (
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    if (onSelectService) {
                      onSelectService(s.clientLineId);
                    }
                    setExpanded((prev) => !prev);
                  }}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-slate-300 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 dark:border-[#243044] dark:bg-[#0a0e1a] dark:text-slate-400 dark:hover:border-[#243044] dark:hover:text-slate-200 dark:focus-visible:ring-slate-500 dark:focus-visible:ring-offset-[#0a0e1a]"
                  aria-label={expanded ? labels.collapseServiceDetails : labels.expandServiceDetails}
                >
                  {expanded ? (
                    <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.5} />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  )}
                </button>
              ) : null}
              {onDelete ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(s.clientLineId);
                  }}
                  className="rounded-lg border border-slate-200/80 bg-white p-1.5 text-slate-400 transition hover:border-red-100 hover:bg-red-50 hover:text-red-500 dark:border-[#243044] dark:bg-[#0a0e1a] dark:text-slate-500 dark:hover:border-red-900/40 dark:hover:bg-red-950/30 dark:hover:text-red-400"
                  aria-label={deleteAriaLabel}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>
          </div>
        ) : (
          <div className={`grid items-start gap-2 ${lineItemGridColumns} sm:items-center`}>
            {onUpdateLineItem ? (
              <div className="min-w-0" onClick={(event) => event.stopPropagation()}>
                <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400 sm:hidden">
                  {labels.columnQty}
                </p>
                <input
                  type="number"
                  value={quantity}
                  min={0}
                  step={0.1}
                  disabled={isDiscountLine}
                  className="w-full rounded border border-slate-200 bg-white px-2 py-1.5 text-right font-mono text-sm font-bold tabular-nums text-slate-900 focus:border-slate-500 focus:outline-none dark:border-[#243044] dark:bg-[#111827] dark:text-slate-100"
                  onChange={(event) => {
                    const next = Number(event.target.value);
                    if (!Number.isFinite(next)) return;
                    onUpdateLineItem(s.clientLineId, { quantity: next });
                  }}
                />
              </div>
            ) : null}
            <div className="min-w-0">
              <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400 sm:hidden">
                {labels.columnItem}
              </p>
                <div className="flex items-start gap-2">
                <button
                  ref={dragActivatorRef}
                  type="button"
                  {...dragListeners}
                  {...dragAttributes}
                  disabled={dragDisabled}
                  className="mt-0.5 shrink-0 rounded p-0.5 text-slate-400 transition hover:bg-slate-200/80 hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-30 dark:text-slate-500 dark:hover:bg-[#1a2234] dark:hover:text-slate-200"
                  aria-label={dragHandleAriaLabel}
                >
                  <GripVertical className="h-3.5 w-3.5" />
                </button>
                <div className="min-w-0">
                  <div className="mb-1 flex flex-wrap items-center gap-1.5">
                    <span
                      aria-hidden
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-1.5 text-[10px] font-medium leading-5 ${pillColors}`}
                    >
                      <PillIcon className="h-2.5 w-2.5" strokeWidth={1.5} />
                      {kindLabel}
                    </span>
                    {showLaborLookup ? (
                      <button
                        type="button"
                        title={labels.laborLookupTriggerTooltip}
                        disabled={isLaborLookupPending}
                        onClick={(e) => {
                          e.stopPropagation();
                          onAddLaborFromPart?.(s.clientLineId);
                        }}
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#243044] dark:bg-[#111827] dark:text-slate-400 dark:hover:border-[#243044] dark:hover:bg-[#1a2234] dark:hover:text-slate-200"
                        aria-label={labels.laborLookupTriggerTooltip}
                      >
                        {isLaborLookupPending ? (
                          <Loader2 className="h-3 w-3 animate-spin" strokeWidth={1.5} />
                        ) : (
                          <Clock className="h-3 w-3" strokeWidth={1.5} />
                        )}
                      </button>
                    ) : null}
                  </div>
                  {isLaborLookupPending && showLaborLookup && laborPendingCount > 0 ? (
                    <ul
                      className="mb-1.5 mt-0.5 space-y-0.5 border-l-2 border-slate-300 pl-2 dark:border-slate-600"
                      aria-busy="true"
                      aria-live="polite"
                    >
                      {laborPendingMessages.map((msg, i) => (
                        <li
                          key={i}
                          className={cn(
                            "flex items-start gap-1.5 text-xs leading-snug transition-colors duration-300",
                            i === laborPendingStepIndex
                              ? "font-medium text-slate-800 dark:text-slate-200"
                              : "text-slate-500 dark:text-slate-500"
                          )}
                        >
                          <span
                            aria-hidden
                            className={cn(
                              "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-300",
                              i === laborPendingStepIndex
                                ? "bg-slate-600 dark:bg-slate-400"
                                : "bg-slate-300 dark:bg-slate-600"
                            )}
                          />
                          <span>{msg}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <span className="block text-sm font-bold text-slate-900 dark:text-slate-100">{localizedTitle}</span>
                  {errorLabel ? (
                    <span className="mt-1 inline-flex text-xs font-medium text-red-600 dark:text-red-400">
                      {errorLabel}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
            {onUpdateLineItem ? (
              <>
                <div className="min-w-0" onClick={(event) => event.stopPropagation()}>
                  <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400 sm:hidden">
                    {labels.columnEach}
                  </p>
                  <input
                    type="number"
                    value={isDiscountLine ? discountValue : unitPrice}
                    min={0}
                    step={0.01}
                    disabled={isDiscountLine}
                    className="w-full rounded border border-slate-200 bg-white px-2 py-1.5 text-right font-mono text-sm tabular-nums text-slate-600 focus:border-slate-500 focus:outline-none dark:border-[#243044] dark:bg-[#111827] dark:text-slate-300"
                    onChange={(event) => {
                      const next = Number(event.target.value);
                      if (!Number.isFinite(next)) return;
                      onUpdateLineItem(s.clientLineId, { unitPrice: next });
                    }}
                  />
                </div>
                <div className="min-w-0 text-right" onClick={(event) => event.stopPropagation()}>
                  <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400 sm:hidden">
                    {labels.discountLabel}
                  </p>
                  {isDiscountLine || isDiscountEditorOpen ? (
                    <div className="ml-auto flex w-full items-center justify-end gap-1">
                      <input
                        type="number"
                        value={discountValue}
                        min={0}
                        step={discountType === "percentage" ? 1 : 0.01}
                        className="h-[30px] min-w-0 w-9 flex-1 rounded border border-slate-200 bg-white px-1.5 text-right font-mono text-sm tabular-nums text-slate-700 focus:border-slate-500 focus:outline-none dark:border-[#243044] dark:bg-[#111827] dark:text-slate-300"
                        onChange={(event) => {
                          const next = Number(event.target.value);
                          if (!Number.isFinite(next)) return;
                          onUpdateLineItem?.(s.clientLineId, {
                            discountValue: Math.max(0, next),
                            ...(isDiscountLine
                              ? { unitPrice: discountType === "value" ? Math.max(0, next) : 0, quantity: 1 }
                              : {}),
                          });
                        }}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateLineItem?.(s.clientLineId, {
                            discountType: discountType === "percentage" ? "value" : "percentage",
                            ...(isDiscountLine
                              ? {
                                  unitPrice:
                                    discountType === "percentage" ? Math.max(0, discountValue) : 0,
                                  quantity: 1,
                                  isTaxable: false,
                                }
                              : {}),
                          })
                        }
                        className="inline-flex h-[30px] w-7 items-center justify-center rounded border border-slate-200 bg-white px-1 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 dark:border-[#243044] dark:bg-[#111827] dark:text-slate-300"
                        aria-label={discountType === "percentage" ? labels.discountDollar : labels.discountPercent}
                      >
                        {discountType === "percentage" ? labels.discountPercent : labels.discountDollar}
                      </button>
                      {!isDiscountLine ? (
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateLineItem?.(s.clientLineId, { discountType: "percentage", discountValue: 0 });
                            setIsDiscountEditorOpen(false);
                          }}
                          className="inline-flex h-[30px] w-5 items-center justify-center rounded border border-slate-200 bg-white text-xs font-semibold text-slate-500 transition-colors hover:border-slate-300 hover:text-slate-700 dark:border-[#243044] dark:bg-[#111827] dark:text-slate-400 dark:hover:text-slate-200"
                          aria-label={labels.removeDiscount}
                        >
                          ×
                        </button>
                      ) : null}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setIsDiscountEditorOpen(true);
                        onUpdateLineItem?.(s.clientLineId, { discountType: "percentage", discountValue: 0 });
                      }}
                      className="inline-flex h-[30px] w-full items-center justify-center rounded border border-dashed border-slate-200 bg-white px-2 text-xs font-semibold text-slate-600 transition-colors hover:border-slate-300 dark:border-[#243044] dark:bg-[#111827] dark:text-slate-300"
                    >
                      {labels.addDiscount}
                    </button>
                  )}
                </div>
                <div className="min-w-0 text-right" onClick={(event) => event.stopPropagation()}>
                  <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400 sm:hidden">
                    {labels.columnTaxable}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (isDiscountLine) return;
                      onUpdateLineItem(s.clientLineId, { isTaxable: !isTaxable });
                    }}
                    className={`inline-flex h-[30px] w-full items-center justify-center rounded border px-2 text-xs font-semibold transition-colors focus:outline-none ${
                      isTaxable
                        ? "border-teal-800/65 bg-teal-900/[0.08] text-slate-900 shadow-xs hover:bg-teal-900/[0.12] hover:border-teal-900/85 dark:border-teal-600/65 dark:bg-teal-950/25 dark:text-slate-100 dark:hover:bg-teal-950/40"
                        : "border-slate-300 bg-white text-slate-600 hover:border-slate-400 hover:bg-slate-50 dark:border-[#334155] dark:bg-[#111827] dark:text-slate-400 dark:hover:border-[#475569]"
                    }`}
                    disabled={isDiscountLine}
                  >
                    {isTaxable ? labels.taxableYes : labels.taxableNo}
                  </button>
                </div>
                <div className="min-w-0 text-right">
                  <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400 sm:hidden">
                    {labels.columnSubtotal}
                  </p>
                  <div className="flex h-[30px] w-full flex-col items-end justify-center px-1 text-right font-mono text-sm tabular-nums leading-tight">
                    {isDiscountLine ? (
                      <span className="font-bold text-rose-700 dark:text-rose-300">
                        {discountType === "percentage"
                          ? `-${discountValue.toFixed(0)}%`
                          : currencyFormatter.format((discountValue || unitPrice) * -1)}
                      </span>
                    ) : hasDiscount ? (
                      <>
                        <span className="text-xs font-medium text-slate-400 line-through dark:text-slate-500">
                          {currencyFormatter.format(lineSubtotal)}
                        </span>
                        <span className="font-bold text-slate-900 dark:text-slate-50">
                          {currencyFormatter.format(discountedSubtotal)}
                        </span>
                      </>
                    ) : (
                      <span className="font-bold text-slate-900 dark:text-slate-50">
                        {currencyFormatter.format(lineSubtotal)}
                      </span>
                    )}
                  </div>
                </div>
              </>
            ) : null}
            <div className="flex shrink-0 items-center justify-end gap-1.5">
              {onDelete ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(s.clientLineId);
                  }}
                  className="rounded border border-slate-200 bg-white p-1 text-slate-400 transition hover:border-red-100 hover:bg-red-50 hover:text-red-500 dark:border-[#243044] dark:bg-[#111827] dark:text-slate-500 dark:hover:bg-red-950/30 dark:hover:text-red-400"
                  aria-label={deleteAriaLabel}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>
          </div>
        )}
      </div>

      {isService && expanded && (nestedChildren || addRowSlot) ? (
        <div className="border-t border-slate-200 bg-white pt-0 dark:border-[#243044] dark:bg-[#0a0e1a]">
          <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50/90 px-3 py-2 dark:border-[#243044] dark:bg-[#111827]/80">
            <span className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400">
              {labels.includedItemsHeading}
            </span>
          </div>
          {hasLines ? (
            <div
              className={`hidden border-b border-slate-100 bg-slate-100/75 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:border-[#243044] dark:bg-[#1a2234]/80 dark:text-slate-400 sm:grid ${lineItemGridColumns}`}
            >
              <span>{labels.columnQty}</span>
              <span>{labels.columnItem}</span>
              <span className="text-center">{labels.columnEach}</span>
              <span className="text-center">{labels.discountLabel}</span>
              <span className="text-center">{labels.columnTaxable}</span>
              <span className="text-center">{labels.columnSubtotal}</span>
              <span> </span>
            </div>
          ) : null}
          <div className="divide-y divide-slate-200 dark:divide-[#243044]">{nestedChildren}</div>
          {addRowSlot}
        </div>
      ) : null}

      {isService ? (
        <div
          className="border-t border-slate-200 bg-slate-100 px-4 py-2.5 dark:border-[#243044] dark:bg-[#111827]"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex justify-end">
            <div className="text-right">
              <span className="block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                {labels.totalLabelTotal}
              </span>
              <span className="font-mono text-lg font-bold tabular-nums tracking-tight text-slate-900 dark:text-slate-100">
                {currencyFormatter.format(serviceTotal)}
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
