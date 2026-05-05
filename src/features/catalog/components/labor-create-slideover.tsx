"use client";

import type { MouseEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { CatalogItemDialogShell } from "@/features/catalog/components/catalog-item-dialog-shell";

import {
  getLaborCreateDefaultValues,
  laborCreateFormSchema,
  type LaborCreateFormValues,
} from "@/features/catalog/lib/labor-create-schema";
import { mapLaborCreateFormToPayload } from "@/features/catalog/lib/map-labor-create-payload";

import { LaborCreateDetailsSidebar } from "./labor-create-details-sidebar";
import { LaborCreatePricingSection } from "./labor-create-pricing-section";

export interface LaborCreateSlideoverProps {
  open: boolean;
  onClose: () => void;
  companyId: string | null;
  shopId: string | null;
  itemId?: string | null;
}

type SectionId = "pricing" | "details" | "quickBooksOnline" | "tags" | "notes";

const NAV_SECTIONS: Array<{ id: SectionId; labelKey: string }> = [
  { id: "pricing", labelKey: "laborCreatePricingSection" },
  { id: "details", labelKey: "laborCreateSettingsSection" },
  { id: "quickBooksOnline", labelKey: "laborCreateQboLabel" },
  { id: "tags", labelKey: "laborCreateTagsLabel" },
  { id: "notes", labelKey: "laborCreateNotesLabel" },
];

function findFirstErrorFieldId(errors: Record<string, unknown>): string | null {
  if ("title" in errors) return "labor-create-title";
  if ("billRate" in errors) return "labor-create-bill-rate";
  if ("billableHours" in errors) return "labor-create-billable-hours";
  if ("costRate" in errors) return "labor-create-cost-rate";
  if ("costEstimatedHours" in errors) return "labor-create-estimated-hours";
  return null;
}

export function LaborCreateSlideover({
  open,
  onClose,
  companyId,
  shopId,
  itemId = null,
}: LaborCreateSlideoverProps) {
  const t = useTranslations("catalog");
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Partial<Record<SectionId, HTMLDivElement | null>>>({});
  const [activeSection, setActiveSection] = useState<SectionId>("pricing");
  const ready = companyId != null && shopId != null;
  const isEditMode = Boolean(itemId);

  const initQuery = { data: undefined as { shop?: { labor?: boolean }; pricings?: Array<{ _id: string; name: string; rate?: number; default?: boolean }>; qboItem?: Array<{ _id: string; qboId?: string; title?: string }>; tags?: Array<{ _id?: string; name?: string }>; item?: Record<string, unknown> } | undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  const defaultPricing = useMemo(
    () => initQuery.data?.pricings?.find((entry) => entry.default) ?? initQuery.data?.pricings?.[0],
    [initQuery.data?.pricings]
  );

  const form = useForm<LaborCreateFormValues>({
    mode: "onBlur",
    resolver: zodResolver(laborCreateFormSchema),
    defaultValues: getLaborCreateDefaultValues(),
  });

  useEffect(() => {
    if (!open) {
      form.reset(getLaborCreateDefaultValues());
      setActiveSection("pricing");
    }
  }, [form, open]);

  useEffect(() => {
    if (!open || isEditMode || !defaultPricing) return;
    form.reset(
      getLaborCreateDefaultValues({
        defaultBillRate: defaultPricing.rate ?? 0,
        defaultPricingId: defaultPricing._id,
      })
    );
  }, [defaultPricing, form, isEditMode, open]);

  useEffect(() => {
    if (!open || !isEditMode) return;
    const item = initQuery.data?.item;
    if (!item) return;
    form.reset(getLaborCreateDefaultValues({ item }));
  }, [form, initQuery.data?.item, isEditMode, open]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape" && open) onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, open]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || !open) return;
    const activeContainer = container;

    function updateActive() {
      const threshold = activeContainer.scrollTop + activeContainer.clientHeight * 0.35;
      let best: SectionId = "pricing";
      for (const id of NAV_SECTIONS.map((section) => section.id)) {
        const element = sectionRefs.current[id];
        if (element && element.offsetTop <= threshold) best = id;
      }
      setActiveSection(best);
    }

    updateActive();
    activeContainer.addEventListener("scroll", updateActive, { passive: true });
    return () => activeContainer.removeEventListener("scroll", updateActive);
  }, [open]);

  function scrollToSection(id: SectionId) {
    const element = sectionRefs.current[id];
    if (element) element.scrollIntoView({ behavior: "smooth", block: "start" });
    setActiveSection(id);
  }

  const saveMutation = { mutate: (() => {}) as (...args: unknown[]) => void, mutateAsync: (async () => ({})) as (...args: unknown[]) => Promise<unknown>, isPending: false, isError: false, error: null, reset: () => {} };

  const onSubmit = form.handleSubmit(
    (values) => saveMutation.mutate(values),
    (errors) => {
      const targetId = findFirstErrorFieldId(errors);
      if (!targetId) return;
      const field = document.getElementById(targetId);
      if (!field) return;
      field.scrollIntoView({ behavior: "smooth", block: "center" });
      if ("focus" in field && typeof field.focus === "function") field.focus();
    }
  );

  async function handleTitleBlur() {
    // Uniqueness check disabled — API endpoint removed
  }

  const loading = saveMutation.isPending;
  const title =
    isEditMode && t.has("laborEditTitle") ? t("laborEditTitle") : t("laborCreateTitle");
  const description =
    isEditMode && t.has("laborEditDescription")
      ? t("laborEditDescription")
      : t("laborCreateDescription");
  const saveLabel =
    isEditMode && t.has("laborEditSave") ? t("laborEditSave") : t("laborCreateSave");
  const savingLabel =
    isEditMode && t.has("laborEditSaving") ? t("laborEditSaving") : t("laborCreateSaving");

  return (
    <FormProvider {...form}>
      <CatalogItemDialogShell
        open={open}
        onClose={onClose}
        ariaLabelledBy="labor-create-title"
        closeAriaLabel={t("laborCreateClose")}
        title={title}
        subtitle={description}
        dataTestId="labor-create-slideover"
        sections={NAV_SECTIONS.map((section) => ({ id: section.id, label: t(section.labelKey) }))}
        activeSectionId={activeSection}
        onSectionSelect={(id) => scrollToSection(id as SectionId)}
        body={
          <form
            onSubmit={onSubmit}
            onBlur={(event) => {
              const target = event.target as HTMLElement | null;
              if (target?.id === "labor-create-title") {
                void handleTitleBlur();
              }
            }}
          >
            <div ref={scrollContainerRef}>
              {initQuery.isLoading ? (
                <p className="m-4 text-sm text-slate-500 dark:text-slate-400">{t("laborCreateLoadingInit")}</p>
              ) : null}
              {initQuery.isError ? (
                <p className="m-4 text-sm text-red-700 dark:text-red-300" role="alert">
                  {t("laborCreateLoadError")}
                </p>
              ) : null}
              {initQuery.data?.shop?.labor === false ? (
                <p className="m-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-100">
                  {t("laborCreateShopDisabledHint")}
                </p>
              ) : null}

              <div
                ref={(el) => {
                  sectionRefs.current.pricing = el;
                }}
                className="border-b border-slate-100 px-6 py-5 dark:border-navy-700"
              >
                <LaborCreatePricingSection pricings={initQuery.data?.pricings ?? []} disabled={loading} />
              </div>
              <div
                ref={(el) => {
                  sectionRefs.current.details = el;
                }}
                className="px-6 py-5"
              >
                <LaborCreateDetailsSidebar
                  disabled={loading}
                  companyId={companyId}
                  shopId={shopId}
                  qboItems={initQuery.data?.qboItem ?? []}
                  availableTags={initQuery.data?.tags ?? []}
                  onSectionRef={(id, el) => {
                    sectionRefs.current[id] = el;
                  }}
                />
              </div>
            </div>
          </form>
        }
        footerRight={
          <>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              {t("laborCreateCancel")}
            </Button>
            <Button
              type="submit"
              onClick={onSubmit}
              disabled={loading || initQuery.isLoading || !ready || initQuery.data?.shop?.labor === false}
            >
              {loading ? savingLabel : saveLabel}
            </Button>
          </>
        }
      />
    </FormProvider>
  );
}
