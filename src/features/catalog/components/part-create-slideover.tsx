"use client";

import type { MouseEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { CatalogItemDialogShell } from "@/features/catalog/components/catalog-item-dialog-shell";

import { PartCreateMainSection } from "@/features/catalog/components/part-create-main-section";
import { PartCreateSettingsSection } from "@/features/catalog/components/part-create-settings-section";
import { mapPartCreateFormToPayload } from "@/features/catalog/lib/map-part-create-payload";
import {
  getPartCreateDefaultValues,
  partCreateFormSchema,
  type PartCreateFormValues,
} from "@/features/catalog/lib/part-create-schema";

export interface PartCreateSlideoverProps {
  open: boolean;
  onClose: () => void;
  companyId: string | null;
  shopId: string | null;
  itemId?: string | null;
  onCreateSuccess?: (itemId: string) => void;
}

type SectionId = "identity" | "pricing" | "classification" | "settings" | "description" | "advanced";

const NAV_SECTIONS: Array<{ id: SectionId; labelKey: string }> = [
  { id: "identity", labelKey: "partCreateIdentitySection" },
  { id: "pricing", labelKey: "partCreatePricingSection" },
  { id: "classification", labelKey: "partCreateClassificationSection" },
  { id: "settings", labelKey: "partCreateSettingsSection" },
  { id: "description", labelKey: "partCreateDescriptionSection" },
  { id: "advanced", labelKey: "partCreateAdvancedSection" },
];

function findFirstErrorFieldId(errors: Record<string, unknown>): string | null {
  if ("title" in errors) return "part-create-title";
  if ("defaultQty" in errors) return "part-create-default-qty";
  if ("cost" in errors) return "part-create-cost";
  if ("price" in errors) return "part-create-price";
  return null;
}

export function PartCreateSlideover({
  open,
  onClose,
  companyId,
  shopId,
  itemId = null,
  onCreateSuccess,
}: PartCreateSlideoverProps) {
  const t = useTranslations("catalog");
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Partial<Record<SectionId, HTMLDivElement | null>>>({});
  const [activeSection, setActiveSection] = useState<SectionId>("identity");
  const [addAnother, setAddAnother] = useState(false);
  const ready = companyId != null && shopId != null;
  const isEditMode = Boolean(itemId);

  const initQuery = { data: undefined as { shop?: { appsettings?: { manualOrderSettings?: { isTaxablePart?: boolean } }; parts?: boolean }; pricings?: Array<{ _id: string; name: string }>; qboItem?: Array<{ _id: string; qboId?: string; title?: string }>; tags?: Array<{ _id?: string; name?: string }>; item?: Record<string, unknown> } | undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  const defaultTaxable = initQuery.data?.shop?.appsettings?.manualOrderSettings?.isTaxablePart;

  const form = useForm<PartCreateFormValues>({
    mode: "onBlur",
    resolver: zodResolver(partCreateFormSchema),
    defaultValues: getPartCreateDefaultValues(),
  });

  useEffect(() => {
    if (!open) {
      form.reset(getPartCreateDefaultValues());
      setActiveSection("identity");
      setAddAnother(false);
    }
  }, [form, open]);

  useEffect(() => {
    if (!open || isEditMode) return;
    form.reset(getPartCreateDefaultValues({ defaultTaxable }));
  }, [defaultTaxable, form, isEditMode, open]);

  useEffect(() => {
    if (!open || !isEditMode || !shopId) return;
    const item = initQuery.data?.item;
    if (!item) return;
    form.reset(getPartCreateDefaultValues({ defaultTaxable, item, shopId }));
  }, [defaultTaxable, form, initQuery.data?.item, isEditMode, open, shopId]);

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
      let best: SectionId = "identity";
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

  async function handleUniquenessBlur() {
    // Uniqueness check disabled — API endpoint removed
  }

  const loading = saveMutation.isPending;
  const title = isEditMode && t.has("partEditTitle") ? t("partEditTitle") : t("partCreateTitle");
  const description =
    isEditMode && t.has("partEditDescription") ? t("partEditDescription") : t("partCreateDescription");
  const saveLabel = isEditMode && t.has("partEditSave") ? t("partEditSave") : t("partCreateSave");
  const savingLabel = isEditMode && t.has("partEditSaving") ? t("partEditSaving") : t("partCreateSaving");
  const addAnotherLabel = t.has("partCreateAddAnotherLabel")
    ? t("partCreateAddAnotherLabel")
    : t("discountAddAnotherLabel");

  return (
    <FormProvider {...form}>
      <CatalogItemDialogShell
        open={open}
        onClose={onClose}
        ariaLabelledBy="part-create-title"
        closeAriaLabel={t("partCreateClose")}
        title={title}
        subtitle={description}
        dataTestId="part-create-slideover"
        sections={NAV_SECTIONS.map((section) => ({ id: section.id, label: t(section.labelKey) }))}
        activeSectionId={activeSection}
        onSectionSelect={(id) => scrollToSection(id as SectionId)}
        body={
          <form
            onSubmit={onSubmit}
            onBlur={(event) => {
              const target = event.target as HTMLElement | null;
              if (target?.id === "part-create-title" || target?.id === "part-create-code") {
                void handleUniquenessBlur();
              }
            }}
          >
            <div ref={scrollContainerRef}>
              {initQuery.isLoading ? (
                <p className="m-4 text-sm text-slate-500 dark:text-slate-400">{t("partCreateLoadingInit")}</p>
              ) : null}
              {initQuery.isError ? (
                <p className="m-4 text-sm text-red-700 dark:text-red-300" role="alert">
                  {t("partCreateLoadError")}
                </p>
              ) : null}
              {initQuery.data?.shop?.parts === false ? (
                <p className="m-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-100">
                  {t("partCreateShopDisabledHint")}
                </p>
              ) : null}

              <PartCreateMainSection
                disabled={loading}
                onSectionRef={(id, el) => {
                  sectionRefs.current[id] = el;
                }}
              />
              <PartCreateSettingsSection
                disabled={loading}
                companyId={companyId}
                shopId={shopId}
                pricings={initQuery.data?.pricings ?? []}
                qboItems={initQuery.data?.qboItem ?? []}
                availableTags={initQuery.data?.tags ?? []}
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
                onChange={(event) => setAddAnother(event.target.checked)}
                className="accent-teal-600"
              />
              {addAnotherLabel}
            </label>
          )
        }
        footerRight={
          <>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              {t("partCreateCancel")}
            </Button>
            <Button
              type="submit"
              form=""
              onClick={onSubmit}
              disabled={loading || initQuery.isLoading || !ready || initQuery.data?.shop?.parts === false}
            >
              {loading ? savingLabel : saveLabel}
            </Button>
          </>
        }
      />
    </FormProvider>
  );
}

