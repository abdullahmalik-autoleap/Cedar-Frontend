"use client";

import type { MouseEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { CatalogItemDialogShell } from "@/features/catalog/components/catalog-item-dialog-shell";

import { TireCreateMainSection } from "@/features/catalog/components/tire-create-main-section";
import { TireCreateSettingsSection } from "@/features/catalog/components/tire-create-settings-section";
import { TireCreateSpecsSection } from "@/features/catalog/components/tire-create-specs-section";
import { mapCatalogItemToTireFormValues } from "@/features/catalog/lib/map-catalog-item-to-tire-form";
import { mapTireCreateFormToPayload } from "@/features/catalog/lib/map-tire-create-payload";
import {
  getTireCreateDefaultValues,
  tireCreateFormSchema,
  type TireCreateFormValues,
} from "@/features/catalog/lib/tire-create-schema";

export interface TireCreateSlideoverProps {
  open: boolean;
  onClose: () => void;
  companyId: string | null;
  shopId: string | null;
  itemId?: string | null;
  onCreateSuccess?: (itemId: string) => void;
}

type SectionId =
  | "identity"
  | "size"
  | "pricing"
  | "specifications"
  | "settings"
  | "description"
  | "advanced";

const NAV_SECTIONS: Array<{ id: SectionId; labelKey: string }> = [
  { id: "identity", labelKey: "tireCreateIdentitySection" },
  { id: "size", labelKey: "tireCreateSizeSection" },
  { id: "pricing", labelKey: "tireCreatePricingSection" },
  { id: "specifications", labelKey: "tireCreateTabSpecs" },
  { id: "settings", labelKey: "tireCreateInventoryAndSettingsSection" },
  { id: "description", labelKey: "tireCreateDescriptionSection" },
  { id: "advanced", labelKey: "tireCreateAdvancedSection" },
];

function composeTitle(values: TireCreateFormValues): string {
  const model = values.model.trim();
  const size =
    values.sizeMode === "raw"
      ? values.rawSize?.trim() ?? ""
      : `${values.tireWidth?.trim() ?? ""}/${values.tireProfile?.trim() ?? ""}R${
          values.tireDiameter?.trim() ?? ""
        }`.replace(/^\/R$/, "");
  return [size, model].filter(Boolean).join(" ").trim();
}

function findFirstErrorFieldId(errors: Record<string, unknown>): string | null {
  if ("brand" in errors) return "tire-create-brand";
  if ("model" in errors) return "tire-create-model";
  if ("cost" in errors) return "tire-create-cost";
  if ("price" in errors) return "tire-create-price";
  return null;
}

export const TireCreateSlideover = ({
  open,
  onClose,
  companyId,
  shopId,
  itemId = null,
  onCreateSuccess,
}: TireCreateSlideoverProps) => {
  const t = useTranslations("catalog");
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Partial<Record<SectionId, HTMLDivElement | null>>>({});
  const [activeSection, setActiveSection] = useState<SectionId>("identity");
  const [addAnother, setAddAnother] = useState(false);
  const isEditMode = Boolean(itemId);
  const ready = companyId != null && shopId != null;

  const initQuery = { data: undefined as { item?: unknown; shop?: { tire?: boolean }; pricings?: unknown[]; qboItem?: unknown[]; supplier?: unknown[]; tags?: unknown[]; locations?: unknown[] } | undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  const form = useForm<TireCreateFormValues>({
    mode: "onBlur",
    resolver: zodResolver(tireCreateFormSchema),
    defaultValues: getTireCreateDefaultValues(),
  });

  useEffect(() => {
    if (!open) {
      form.reset(getTireCreateDefaultValues());
      setActiveSection("identity");
      setAddAnother(false);
    }
  }, [form, open]);

  useEffect(() => {
    if (!open || !isEditMode || !shopId) return;
    const item = initQuery.data?.item;
    if (!item) return;
    form.reset(mapCatalogItemToTireFormValues(item, shopId));
  }, [form, initQuery.data?.item, isEditMode, open, shopId]);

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

  const saveMutation = useMutation({
    mutationFn: async (values: TireCreateFormValues) => {
      if (!shopId) throw new Error("Missing shop");
      mapTireCreateFormToPayload({
        values,
        shopId,
        ...(itemId ? { itemId } : {}),
      });
      await new Promise((resolve) => setTimeout(resolve, 300));
      return { _id: itemId ?? `new-${Date.now()}` } as { _id: string };
    },
    onSuccess: async (savedItem) => {
      toast.success(t(itemId ? "tireEditSuccessToast" : "tireCreateSuccessToast"));
      if (!isEditMode && addAnother) {
        form.reset(getTireCreateDefaultValues());
        setActiveSection("identity");
        return;
      }
      if (!isEditMode && savedItem?._id) {
        onCreateSuccess?.(savedItem._id);
      }
      onClose();
    },
    onError: (error: Error) => {
      toast.error(t(itemId ? "tireEditErrorToast" : "tireCreateErrorToast", { message: error.message }));
    },
  });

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
    if (!ready || isEditMode) return;
    // Uniqueness check stubbed — endpoint removed
  }

  const loading = saveMutation.isPending;
  const title = isEditMode && t.has("tireEditTitle") ? t("tireEditTitle") : t("tireCreateTitle");
  const description =
    isEditMode && t.has("tireEditDescription") ? t("tireEditDescription") : t("tireCreateDescription");
  const saveLabel = isEditMode && t.has("tireEditSave") ? t("tireEditSave") : t("tireCreateSave");
  const savingLabel = isEditMode && t.has("tireEditSaving") ? t("tireEditSaving") : t("tireCreateSaving");

  return (
    <FormProvider {...form}>
      <CatalogItemDialogShell
        open={open}
        onClose={onClose}
        ariaLabelledBy="tire-create-title"
        closeAriaLabel={t("tireCreateClose")}
        title={title}
        subtitle={description}
        dataTestId="tire-create-slideover"
        sections={NAV_SECTIONS.map((section) => ({ id: section.id, label: t(section.labelKey) }))}
        activeSectionId={activeSection}
        onSectionSelect={(id) => scrollToSection(id as SectionId)}
        body={
          <form
            onSubmit={onSubmit}
            onBlur={(event) => {
              const target = event.target as HTMLElement | null;
              if (
                target?.id === "tire-create-brand" ||
                target?.id === "tire-create-model" ||
                target?.id === "tire-create-code"
              ) {
                void handleUniquenessBlur();
              }
            }}
          >
            <div ref={scrollContainerRef}>
              {initQuery.isLoading ? (
                <p className="m-4 text-sm text-slate-500 dark:text-slate-400">{t("tireCreateLoadingInit")}</p>
              ) : null}
              {initQuery.isError ? (
                <p className="m-4 text-sm text-red-700 dark:text-red-300" role="alert">
                  {t("tireCreateLoadError")}
                </p>
              ) : null}
              {initQuery.data?.shop?.tire === false ? (
                <p className="m-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-100">
                  {t("tireCreateShopDisabledHint")}
                </p>
              ) : null}

              <TireCreateMainSection
                disabled={loading}
                companyId={companyId}
                shopId={shopId}
                pricings={initQuery.data?.pricings ?? []}
                onSectionRef={(id, el) => {
                  sectionRefs.current[id] = el;
                }}
              />
              <TireCreateSpecsSection
                disabled={loading}
                companyId={companyId}
                shopId={shopId}
                onSectionRef={(id, el) => {
                  sectionRefs.current[id] = el;
                }}
              />
              <TireCreateSettingsSection
                disabled={loading}
                companyId={companyId}
                shopId={shopId}
                qboItems={initQuery.data?.qboItem ?? []}
                suppliers={initQuery.data?.supplier ?? []}
                availableTags={initQuery.data?.tags ?? []}
                availableLocations={initQuery.data?.locations ?? []}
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
              {t("discountAddAnotherLabel")}
            </label>
          )
        }
        footerRight={
          <>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              {t("tireCreateCancel")}
            </Button>
            <Button
              type="submit"
              form=""
              onClick={onSubmit}
              disabled={loading || initQuery.isLoading || !ready || initQuery.data?.shop?.tire === false}
            >
              {loading ? savingLabel : saveLabel}
            </Button>
          </>
        }
      />
    </FormProvider>
  );
};
