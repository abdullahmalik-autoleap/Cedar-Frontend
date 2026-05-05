"use client"; // Client: portal, form, queries, scroll-spy

import type { MouseEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { useCatalogLanguages } from "@/features/catalog/lib/catalog-language-provider";

import {
  discountCreateFormSchema,
  getDiscountCreateDefaultValues,
  getDiscountEditDefaultValues,
  type DiscountCreateFormValues,
} from "@/features/catalog/lib/discount-create-schema";
import {
  mapDiscountCreateFormToPayload,
  mapDiscountEditFormToPayload,
} from "@/features/catalog/lib/map-discount-create-payload";
import { DiscountTypeSection } from "@/features/catalog/components/discount-create-type-section";
import { DiscountDetailsSection } from "@/features/catalog/components/discount-create-details-section";
import { DiscountSettingsSection } from "@/features/catalog/components/discount-create-settings-section";
import { CatalogItemDialogShell } from "@/features/catalog/components/catalog-item-dialog-shell";

// ── Types ────────────────────────────────────────────
export interface DiscountCreateFlyoutProps {
  open: boolean;
  onClose: () => void;
  companyId: string | null;
  shopId: string | null;
  /** When provided the flyout opens in edit mode and pre-populates from the existing item. */
  discountId?: string | null;
}

type SectionId = "type" | "basic" | "details" | "validity" | "settings" | "additional" | "tags";

const NAV_SECTIONS: Array<{ id: SectionId; labelKey: string }> = [
  { id: "type", labelKey: "discountNavType" },
  { id: "basic", labelKey: "discountNavBasic" },
  { id: "details", labelKey: "discountNavDetails" },
  { id: "validity", labelKey: "discountNavValidity" },
  { id: "settings", labelKey: "discountNavSettings" },
  { id: "additional", labelKey: "discountNavAdditional" },
  { id: "tags", labelKey: "discountNavTags" },
];

// ── Component ────────────────────────────────────────
// This component exceeds 200 lines because it owns modal lifecycle, scroll-spy,
// two queries, a mutation, and a multi-section form — splitting further would
// scatter the data flow unnecessarily.
export function DiscountCreateFlyout({ open, onClose, companyId, shopId, discountId }: DiscountCreateFlyoutProps) {
  const t = useTranslations("catalog");
  const { isActive: isLangActive } = useCatalogLanguages();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Partial<Record<SectionId, HTMLDivElement | null>>>({});
  const [activeSection, setActiveSection] = useState<SectionId>("type");
  const [addAnother, setAddAnother] = useState(false);
  const ready = companyId != null && shopId != null;
  const isEditMode = Boolean(discountId);

  const initQuery = { data: undefined as Record<string, unknown> | undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  const codeMasterQuery = { data: undefined as { categories?: Array<{ _id: string; categoryName?: string; categoryId?: string }> } | undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  const tagsQuery = { data: undefined as unknown[] | undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  const form = useForm<DiscountCreateFormValues>({
    mode: "onBlur",
    resolver: zodResolver(discountCreateFormSchema),
    defaultValues: getDiscountCreateDefaultValues(),
  });

  const titleWatch = useWatch({ control: form.control, name: "title" });
  const debouncedTitle = useDebouncedValue((titleWatch ?? "").trim(), 400);

  const titleUniqueQuery = { data: undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  const titleTaken = debouncedTitle.length > 0 && !titleUniqueQuery.isFetching && titleUniqueQuery.data === false;

  // Reset or populate form when open state / mode changes
  useEffect(() => {
    if (!open) {
      form.reset(getDiscountCreateDefaultValues());
      setAddAnother(false);
      setActiveSection("type");
    }
  }, [open, form]);

  // Populate form from API item once edit init data loads
  useEffect(() => {
    if (open && isEditMode && initQuery.data?.item) {
      form.reset(getDiscountEditDefaultValues(initQuery.data.item));
    }
  }, [open, isEditMode, initQuery.data, form]);

  // Esc to close
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && open) onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, open]);

  // Scroll-spy: pick the section whose top edge is closest to (but above) 40% of the
  // container height. Scroll-position math is more reliable than IntersectionObserver
  // when sections are different heights or nested close together.
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || !open) return;

    function updateActive() {
      if (!container) return;
      const threshold = container.scrollTop + container.clientHeight * 0.35;
      let best: SectionId = "type";
      for (const id of NAV_SECTIONS.map((s) => s.id)) {
        const el = sectionRefs.current[id];
        if (el && el.offsetTop <= threshold) best = id;
      }
      setActiveSection(best);
    }

    updateActive();
    container.addEventListener("scroll", updateActive, { passive: true });
    return () => container.removeEventListener("scroll", updateActive);
  }, [open]);

  function scrollToSection(id: SectionId) {
    const el = sectionRefs.current[id];
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    setActiveSection(id);
  }

  const saveMutation = { mutate: (() => {}) as (...args: unknown[]) => void, mutateAsync: (async () => ({})) as (...args: unknown[]) => Promise<unknown>, isPending: false, isError: false, error: null, reset: () => {} };

  const onSubmit = form.handleSubmit((values) => saveMutation.mutate(values));

  const discountDisabled = initQuery.data?.shop?.discount === false;
  const loading = saveMutation.isPending;
  const saveDisabled =
    loading || initQuery.isLoading || !ready || discountDisabled || titleTaken ||
    (debouncedTitle.length > 0 && titleUniqueQuery.isFetching);

  const categories = codeMasterQuery.data?.categories ?? [];
  const availableTags = tagsQuery.data ?? [];

  return (
    <FormProvider {...form}>
      <CatalogItemDialogShell
        open={open}
        onClose={onClose}
        ariaLabelledBy="discount-create-heading"
        closeAriaLabel={t("discountCreateClose")}
        title={isEditMode ? t("discountEditTitle") : t("discountCreateTitle")}
        dataTestId="discount-create-flyout"
        navAriaLabel={t("discountNavAriaLabel")}
        sections={NAV_SECTIONS.map((section) => ({ id: section.id, label: t(section.labelKey) }))}
        activeSectionId={activeSection}
        onSectionSelect={(id) => scrollToSection(id as SectionId)}
        body={
          <form onSubmit={onSubmit}>
            <div ref={scrollContainerRef}>
              {initQuery.isError ? (
                <p className="m-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-100" role="alert">
                  {t("discountCreateLoadError")}
                </p>
              ) : null}
              {discountDisabled ? (
                <p className="m-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-100">
                  {t("discountCreateShopDisabledHint")}
                </p>
              ) : null}

              <div
                ref={(el) => {
                  sectionRefs.current.type = el;
                }}
                data-section-id="type"
                className="border-b border-slate-100 px-6 py-5 dark:border-navy-700"
              >
                <DiscountTypeSection disabled={loading} />
              </div>

              <div
                ref={(el) => {
                  sectionRefs.current.basic = el;
                }}
                data-section-id="basic"
                className="border-b border-slate-100 px-6 py-5 dark:border-navy-700"
              >
                <section aria-labelledby="section-basic-heading">
                  <h3
                    id="section-basic-heading"
                    className="mb-3 text-base font-semibold text-slate-900 dark:text-slate-100"
                  >
                    {t("discountSectionBasic")}
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="discount-create-title-input"
                        className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300"
                      >
                        {t("discountNameENLabel")} <span className="text-red-500">*</span>
                      </label>
                      <Input
                        id="discount-create-title-input"
                        {...form.register("title")}
                        autoComplete="off"
                        disabled={loading}
                        aria-invalid={Boolean(form.formState.errors.title) || titleTaken}
                        placeholder={t("discountNameENPlaceholder")}
                      />
                      {form.formState.errors.title ? (
                        <p className="mt-1 text-xs text-red-600 dark:text-red-400" role="alert">
                          {t("discountCreateNameError")}
                        </p>
                      ) : null}
                      {titleTaken ? (
                        <p className="mt-1 text-xs text-red-600 dark:text-red-400" role="alert">
                          {t("discountCreateNameDuplicate")}
                        </p>
                      ) : null}
                      {debouncedTitle.length > 0 && titleUniqueQuery.isFetching ? (
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {t("discountCreateNameChecking")}
                        </p>
                      ) : null}
                    </div>
                    {isLangActive("fr") && (
                      <div>
                        <label
                          htmlFor="discount-create-title-fr"
                          className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300"
                        >
                          {t("discountNameFRLabel")}
                        </label>
                        <Input
                          id="discount-create-title-fr"
                          {...form.register("titleFR")}
                          autoComplete="off"
                          disabled={loading}
                          placeholder={t("discountNameFRPlaceholder")}
                        />
                      </div>
                    )}
                    {isLangActive("es") && (
                      <div>
                        <label
                          htmlFor="discount-create-title-es"
                          className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300"
                        >
                          {t("discountNameESLabel")}
                        </label>
                        <Input
                          id="discount-create-title-es"
                          {...form.register("titleES")}
                          autoComplete="off"
                          disabled={loading}
                        />
                      </div>
                    )}
                  </div>
                </section>
              </div>

              <div
                ref={(el) => {
                  sectionRefs.current.details = el;
                }}
                data-section-id="details"
                className="border-b border-slate-100 px-6 py-5 dark:border-navy-700"
              >
                <div
                  ref={(el) => {
                    sectionRefs.current.validity = el;
                  }}
                  data-section-id="validity"
                  className="space-y-6"
                >
                  <DiscountDetailsSection disabled={loading} categories={categories} />
                </div>
              </div>

              <DiscountSettingsSection
                disabled={loading}
                initData={initQuery.data}
                availableTags={availableTags}
                discountOn={form.watch("discountOn")}
                companyId={companyId}
                shopId={shopId}
                onSectionRef={(id, el) => {
                  sectionRefs.current[id] = el;
                }}
              />
            </div>
          </form>
        }
        footerLeft={
          isEditMode ? (
            <span />
          ) : (
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={addAnother}
                onChange={(e) => setAddAnother(e.target.checked)}
                className="accent-teal-600"
              />
              {t("discountAddAnotherLabel")}
            </label>
          )
        }
        footerRight={
          <>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              {t("discountCreateClose")}
            </Button>
            <Button type="submit" form="" onClick={onSubmit} disabled={saveDisabled}>
              {loading
                ? t("discountCreateSaving")
                : isEditMode
                  ? t("discountEditSave")
                  : t("discountCreateSave")}
            </Button>
          </>
        }
      />
    </FormProvider>
  );
}
