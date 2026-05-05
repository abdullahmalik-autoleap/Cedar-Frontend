"use client";

import type { MouseEvent } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { formatCurrency } from "@/shared/lib/format-currency";
import { useAiTranslation } from "@/shared/hooks/use-ai-translation";
import { useCatalogLanguages } from "@/features/catalog/lib/catalog-language-provider";
import { useLineItemSearch } from "@/features/repair-orders/hooks/use-line-item-search";
import type { ServiceAddCatalogRow, ServiceAddTypeFilter } from "@/features/repair-orders/lib/service-add-line-types";

import {
  mapBuilderValuesToCreatePayload,
  mapBuilderValuesToUpdatePayload,
  mapCatalogRowToBuilderLine,
  mapServiceDetailToBuilderValues,
  type CannedServiceBuilderValues,
} from "@/features/catalog/lib/canned-service-builder";
import { getCatalogEnterpriseParam } from "@/features/catalog/lib/catalog-constants";

import { CannedServiceLineBuilder } from "./canned-service-line-builder";
import { CatalogItemDialogShell } from "./catalog-item-dialog-shell";

type SectionId = "details" | "inspection" | "lineItems" | "review";

const NAV_SECTIONS: Array<{ id: SectionId; labelKey: string }> = [
  { id: "details", labelKey: "cannedServiceSectionDetails" },
  { id: "inspection", labelKey: "cannedServiceSectionInspection" },
  { id: "lineItems", labelKey: "cannedServiceSectionLineItems" },
  { id: "review", labelKey: "cannedServiceSectionReview" },
];

interface CannedServiceCreateSlideoverProps {
  open: boolean;
  onClose: () => void;
  companyId: string | null;
  shopId: string | null;
  serviceId?: string | null;
}

const EMPTY_VALUES = mapServiceDetailToBuilderValues(null);

function parseTags(value: string): Array<{ name: string; categoryId?: string; tagType?: string }> {
  return value
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
    .map((name) => ({ name, tagType: "itemTag" }));
}

export const CannedServiceCreateSlideover = ({
  open,
  onClose,
  companyId,
  shopId,
  serviceId = null,
}: CannedServiceCreateSlideoverProps) => {
  const t = useTranslations("catalog");
  const locale = useLocale();
  const enterprise = getCatalogEnterpriseParam();
  const { translate, isTranslating } = useAiTranslation();
  const { isActive: isLangActive } = useCatalogLanguages();
  const ready = companyId != null && shopId != null;
  const isEditMode = Boolean(serviceId);

  const [activeSection, setActiveSection] = useState<SectionId>("details");
  const [values, setValues] = useState<CannedServiceBuilderValues>(EMPTY_VALUES);
  const [lineItemQuery, setLineItemQuery] = useState("");
  const [lineItemTypeFilter, setLineItemTypeFilter] = useState<ServiceAddTypeFilter>("all");
  const [titleTranslationSnapshot, setTitleTranslationSnapshot] = useState<string | null>(null);
  const [titleTranslationError, setTitleTranslationError] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Partial<Record<SectionId, HTMLElement | null>>>({});

  const detailQuery = { data: undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  const searchQuery = useLineItemSearch({
    query: lineItemQuery,
    typeFilter: lineItemTypeFilter,
    companyId,
    shopId,
    enabled: open && ready,
  });

  useEffect(() => {
    if (!open) {
      setValues(EMPTY_VALUES);
      setLineItemQuery("");
      setLineItemTypeFilter("all");
      setTitleTranslationSnapshot(null);
      setTitleTranslationError(null);
      setActiveSection("details");
      return;
    }

    if (!isEditMode) {
      setValues(EMPTY_VALUES);
      return;
    }

    if (detailQuery.data) {
      setValues(mapServiceDetailToBuilderValues(detailQuery.data));
    }
  }, [detailQuery.data, isEditMode, open]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || !open) return;
    const activeContainer = container;

    function updateActive() {
      const threshold = activeContainer.scrollTop + activeContainer.clientHeight * 0.35;
      let best: SectionId = "details";
      for (const section of NAV_SECTIONS) {
        const node = sectionRefs.current[section.id];
        if (node && node.offsetTop <= threshold) {
          best = section.id;
        }
      }
      setActiveSection(best);
    }

    updateActive();
    activeContainer.addEventListener("scroll", updateActive, { passive: true });
    return () => activeContainer.removeEventListener("scroll", updateActive);
  }, [open]);

  const saveMutation = { mutate: (() => {}) as (...args: unknown[]) => void, mutateAsync: (async () => ({})) as (...args: unknown[]) => Promise<unknown>, isPending: false, isError: false, error: null, reset: () => {} };

  const serviceTotals = useMemo(
    () => mapBuilderValuesToCreatePayload(values).serviceTotal,
    [values]
  );

  function scrollToSection(id: SectionId) {
    const node = sectionRefs.current[id];
    if (node) node.scrollIntoView({ behavior: "smooth", block: "start" });
    setActiveSection(id);
  }

  function updateField<K extends keyof CannedServiceBuilderValues>(
    key: K,
    value: CannedServiceBuilderValues[K]
  ) {
    setValues((previous) => ({ ...previous, [key]: value }));
  }

  function handleAddCatalogRow(row: ServiceAddCatalogRow) {
    setValues((previous) => {
      const resolvedRowType = row.catalogKind === "fee" ? "hazmatFee" : row.catalogKind;
      const existing =
        row.catalogKind === "discount"
          ? undefined
          : previous.lines.find((line) => line.itemId === row.id && line.type === resolvedRowType);

      if (existing) {
        return {
          ...previous,
          lines: previous.lines.map((line) =>
            line.clientId === existing.clientId ? { ...line, count: line.count + 1 } : line
          ),
        };
      }

      return { ...previous, lines: [...previous.lines, mapCatalogRowToBuilderLine(row)] };
    });
    setLineItemQuery("");
  }

  function handleLineUpdate(
    lineId: string,
    patch: Partial<Pick<CannedServiceBuilderValues["lines"][number], "count" | "price" | "discountValue">>
  ) {
    setValues((previous) => ({
      ...previous,
      lines: previous.lines.map((line) =>
        line.clientId === lineId ? { ...line, ...patch } : line
      ),
    }));
  }

  function handleLineRemove(lineId: string) {
    setValues((previous) => ({
      ...previous,
      lines: previous.lines.filter((line) => line.clientId !== lineId),
    }));
  }

  const disableSave = !ready || saveMutation.isPending || values.title.trim().length === 0;
  const canTranslateTitle = values.title.trim().length > 0 && !isTranslating;
  const hasTitleChangedSinceTranslate =
    Boolean(values.titleFR.trim()) &&
    Boolean(titleTranslationSnapshot) &&
    values.title.trim() !== titleTranslationSnapshot;
  const showFrTitle = isLangActive("fr");
  const showEsTitle = isLangActive("es");
  const shellTitle =
    isEditMode && t.has("cannedServiceEditTitle")
      ? t("cannedServiceEditTitle")
      : t("cannedServiceCreateTitle");
  const shellSubtitle =
    isEditMode && t.has("cannedServiceEditDescription")
      ? t("cannedServiceEditDescription")
      : t("cannedServiceCreateDescription");

  async function handleTranslateTitle() {
    if (!canTranslateTitle) return;
    try {
      const translated = await translate({ text: values.title.trim(), from: "en", to: "fr" });
      setValues((previous) => ({ ...previous, titleFR: translated }));
      setTitleTranslationSnapshot(values.title.trim());
      setTitleTranslationError(null);
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setTitleTranslationError(t("translationFailedInline"));
    }
  }

  async function handleTranslateTitleEs() {
    if (!canTranslateTitle) return;
    try {
      const translated = await translate({ text: values.title.trim(), from: "en", to: "es" });
      setValues((previous) => ({ ...previous, titleES: translated }));
      setTitleTranslationError(null);
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setTitleTranslationError(t("translationFailedInline"));
    }
  }

  return (
    <CatalogItemDialogShell
      open={open}
      onClose={onClose}
      ariaLabelledBy="canned-service-title"
      closeAriaLabel={t("cannedServiceClose")}
      title={shellTitle}
      subtitle={shellSubtitle}
      dataTestId="canned-service-create-slideover"
      sections={NAV_SECTIONS.map((section) => ({ id: section.id, label: t(section.labelKey) }))}
      activeSectionId={activeSection}
      onSectionSelect={(id) => scrollToSection(id as SectionId)}
      body={
        <div ref={scrollContainerRef}>
          {detailQuery.isLoading ? (
            <p className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">{t("cannedServiceLoading")}</p>
          ) : null}
          {detailQuery.isError ? (
            <p className="px-6 py-4 text-sm text-red-700 dark:text-red-300">{t("cannedServiceLoadError")}</p>
          ) : null}

          <section
            ref={(element) => {
              sectionRefs.current.details = element;
            }}
            className="space-y-4 border-b border-slate-100 px-6 py-5 dark:border-navy-700"
          >
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t("cannedServiceSectionDetails")}
            </h3>
            <div className="space-y-3">
              <div className="grid gap-3 md:grid-cols-2">
                <label className="space-y-1">
                  <span className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {t("cannedServiceTitleLabel")}
                  </span>
                  <input
                    id="canned-service-title"
                    aria-label={t("cannedServiceTitleLabel")}
                    value={values.title}
                    onChange={(event) => updateField("title", event.target.value)}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-navy-600 dark:bg-navy-900 dark:text-slate-100"
                  />
                </label>
                {showFrTitle && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        {t("cannedServiceTitleFrLabel")}
                      </span>
                      <button
                        type="button"
                        disabled={!canTranslateTitle}
                        onClick={() => void handleTranslateTitle()}
                        className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-600 disabled:cursor-not-allowed disabled:opacity-60 dark:text-teal-400 dark:hover:text-teal-300"
                      >
                        {isTranslating ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />
                        ) : (
                          <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
                        )}
                        {hasTitleChangedSinceTranslate ? t("retranslateWithAi") : t("translateWithAi")}
                      </button>
                    </div>
                    <input
                      value={values.titleFR}
                      onChange={(event) => updateField("titleFR", event.target.value)}
                      className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-navy-600 dark:bg-navy-900 dark:text-slate-100"
                    />
                  </div>
                )}
                {showEsTitle && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        {t("cannedServiceTitleEsLabel")}
                      </span>
                      <button
                        type="button"
                        disabled={!canTranslateTitle}
                        onClick={() => void handleTranslateTitleEs()}
                        className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-600 disabled:cursor-not-allowed disabled:opacity-60 dark:text-teal-400 dark:hover:text-teal-300"
                      >
                        {isTranslating ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />
                        ) : (
                          <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
                        )}
                        {t("translateWithAi")}
                      </button>
                    </div>
                    <input
                      value={values.titleES}
                      onChange={(event) => updateField("titleES", event.target.value)}
                      className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-navy-600 dark:bg-navy-900 dark:text-slate-100"
                    />
                  </div>
                )}
              </div>
              {hasTitleChangedSinceTranslate ? (
                <p className="text-xs text-amber-700 dark:text-amber-300">{t("translationSourceChanged")}</p>
              ) : null}
              {titleTranslationError ? (
                <p className="text-xs text-red-600 dark:text-red-400">{titleTranslationError}</p>
              ) : null}
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <label className="space-y-1">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {t("cannedServiceCategoryNameLabel")}
                </span>
                <input
                  value={values.category?.name ?? ""}
                  onChange={(event) =>
                    updateField("category", { ...(values.category ?? {}), name: event.target.value })
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-navy-600 dark:bg-navy-900 dark:text-slate-100"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {t("cannedServiceTagsLabel")}
                </span>
                <input
                  value={values.tags.map((tag) => tag.name).join(", ")}
                  onChange={(event) => updateField("tags", parseTags(event.target.value))}
                  placeholder={t("cannedServiceTagsPlaceholder")}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-navy-600 dark:bg-navy-900 dark:text-slate-100"
                />
              </label>
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={values.status}
                onChange={(event) => updateField("status", event.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-600"
              />
              {t("cannedServiceStatusActiveLabel")}
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {t("cannedServiceNotesLabel")}
              </span>
              <textarea
                value={values.notes}
                onChange={(event) => updateField("notes", event.target.value)}
                rows={3}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-navy-600 dark:bg-navy-900 dark:text-slate-100"
              />
            </label>
          </section>

          <section
            ref={(element) => {
              sectionRefs.current.inspection = element;
            }}
            className="space-y-4 border-b border-slate-100 px-6 py-5 dark:border-navy-700"
          >
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t("cannedServiceSectionInspection")}
            </h3>
            <div className="grid gap-3 md:grid-cols-2">
              <label className="space-y-1">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {t("cannedServiceInspectionIdLabel")}
                </span>
                <input
                  value={values.inspection?.inspectionId ?? ""}
                  onChange={(event) =>
                    updateField("inspection", {
                      ...(values.inspection ?? {}),
                      inspectionId: event.target.value,
                    })
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-navy-600 dark:bg-navy-900 dark:text-slate-100"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {t("cannedServiceInspectionTitleLabel")}
                </span>
                <input
                  value={values.inspection?.title ?? ""}
                  onChange={(event) =>
                    updateField("inspection", {
                      ...(values.inspection ?? {}),
                      title: event.target.value,
                    })
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-navy-600 dark:bg-navy-900 dark:text-slate-100"
                />
              </label>
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={values.inspection?.isAlCertified ?? false}
                onChange={(event) =>
                  updateField("inspection", {
                    ...(values.inspection ?? {}),
                    isAlCertified: event.target.checked,
                  })
                }
                className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-600"
              />
              {t("cannedServiceInspectionCertifiedLabel")}
            </label>
          </section>

          <section
            ref={(element) => {
              sectionRefs.current.lineItems = element;
            }}
            className="space-y-4 border-b border-slate-100 px-6 py-5 dark:border-navy-700"
          >
            <CannedServiceLineBuilder
              locale={locale}
              labels={{
                title: t("cannedServiceLineItemsTitle"),
                helper: t("cannedServiceLineItemsHelper"),
                serviceName: t("cannedServiceLineItemsServiceName"),
                lineType: t("cannedServiceLineTypeLabel"),
                lineQty: t("cannedServiceLineQtyLabel"),
                linePrice: t("cannedServiceLinePriceLabel"),
                lineSubtotal: t("cannedServiceLineSubtotalLabel"),
                lineDelete: t("cannedServiceLineDelete"),
                empty: t("cannedServiceLineItemsEmpty"),
                searchPlaceholder: t.has("cannedServiceAddLinePlaceholder")
                  ? t("cannedServiceAddLinePlaceholder", { service: "{service}" })
                  : "Add part, labor, fee, or discount to {service}...",
                cmdkHint: t("cannedServiceAddLineCmdkHint"),
                typeToSearchHint: t("cannedServiceAddLineTypeToSearchHint"),
                chipAll: t("cannedServiceAddLineChipAll"),
                chipParts: t("cannedServiceAddLineChipParts"),
                chipLabor: t("cannedServiceAddLineChipLabor"),
                chipFees: t("cannedServiceAddLineChipFees"),
                chipDiscounts: t("cannedServiceAddLineChipDiscounts"),
                openFullPicker: t("cannedServiceAddLineOpenFullPicker"),
                searchError: t("cannedServiceAddLineSearchError"),
                addTireQuote: t("cannedServiceAddOverflowAddTireQuote"),
                addTireStorage: t("cannedServiceAddOverflowAddTireStorage"),
                addDiscount: t("cannedServiceAddOverflowAddDiscount"),
                addRoFee: t("cannedServiceAddOverflowAddRoFee"),
                comingSoon: t("cannedServiceAddOverflowComingSoon"),
                onHand: (qty) => t("cannedServiceAddLineOnHand", { qty }),
                paletteTitle: t("cannedServiceAddPaletteTitle"),
                palettePlaceholder: t("cannedServiceAddPalettePlaceholder"),
                paletteEmpty: t("cannedServiceAddPaletteEmpty"),
                paletteLoading: t("cannedServiceAddPaletteLoading"),
                paletteClose: t("cannedServiceAddPaletteClose"),
                paletteVehicleHeader: (context) => t("cannedServiceAddPaletteVehicleHeader", { vehicle: context }),
              }}
              lines={values.lines}
              query={lineItemQuery}
              onQueryChange={setLineItemQuery}
              typeFilter={lineItemTypeFilter}
              onTypeFilterChange={setLineItemTypeFilter}
              searchRows={searchQuery.rows}
              searchLoading={searchQuery.isLoading || searchQuery.isPendingDebounce}
              searchErrorMessage={searchQuery.errorMessage}
              onAddCatalogRow={handleAddCatalogRow}
              onUpdateLine={handleLineUpdate}
              onRemoveLine={handleLineRemove}
              onComingSoonAction={() => toast.info(t("catalogAddItemSoon"))}
            />
          </section>

          <section
            ref={(element) => {
              sectionRefs.current.review = element;
            }}
            className="space-y-3 px-6 py-5"
          >
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t("cannedServiceSectionReview")}
            </h3>
            <div className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm dark:border-navy-600 dark:bg-navy-800">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">{t("cannedServiceReviewItemCount")}</span>
                <span className="font-semibold text-slate-900 dark:text-slate-100">{values.lines.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">{t("cannedServiceReviewTotal")}</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                  {formatCurrency(serviceTotals?.total, locale)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">{t("cannedServiceReviewParts")}</span>
                <span className="font-mono text-slate-900 dark:text-slate-100">
                  {formatCurrency(serviceTotals?.part, locale)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">{t("cannedServiceReviewLabor")}</span>
                <span className="font-mono text-slate-900 dark:text-slate-100">
                  {formatCurrency(serviceTotals?.labor, locale)}
                </span>
              </div>
            </div>
          </section>
        </div>
      }
      footerRight={
        <>
          <Button type="button" variant="outline" onClick={onClose}>
            {t("close")}
          </Button>
          <Button
            type="button"
            variant="primary"
            disabled={disableSave}
            onClick={(event: MouseEvent<HTMLButtonElement>) => {
              event.preventDefault();
              saveMutation.mutate();
            }}
          >
            {saveMutation.isPending
              ? t("cannedServiceSaving")
              : isEditMode
                ? t("cannedServiceSaveEdit")
                : t("cannedServiceSaveCreate")}
          </Button>
        </>
      }
    />
  );
};
