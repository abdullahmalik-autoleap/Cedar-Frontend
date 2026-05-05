"use client"; // Client: portal, form state, queries, mutations

import { useEffect, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";

import {
  getTireStorageCreateDefaultValues,
  mapCatalogItemToTireStorageFormValues,
  tireStorageCreateFormSchema,
  type TireStorageCreateFormValues,
} from "@/features/catalog/lib/tire-storage-create-schema";
import { mapTireStorageCreateFormToPayload } from "@/features/catalog/lib/map-tire-storage-create-payload";
import { CatalogItemDialogShell } from "@/features/catalog/components/catalog-item-dialog-shell";
import { TireStorageBasicSection } from "@/features/catalog/components/tire-storage-basic-section";
import { TireStorageSettingsSection } from "@/features/catalog/components/tire-storage-settings-section";

// ── Types ────────────────────────────────────────────

export interface TireStorageCreateSlideoverProps {
  open: boolean;
  onClose: () => void;
  companyId: string | null;
  shopId: string | null;
  itemId?: string | null;
  onCreateSuccess?: (itemId: string) => void;
}

type SectionId = "basicInfo" | "classification" | "settings" | "notes" | "activityLogs";

const NAV_SECTIONS: Array<{ id: SectionId; labelKey: string }> = [
  { id: "basicInfo", labelKey: "tireStorageNavBasicInfo" },
  { id: "classification", labelKey: "tireStorageNavClassification" },
  { id: "settings", labelKey: "tireStorageNavSettings" },
  { id: "notes", labelKey: "tireStorageNavNotes" },
  { id: "activityLogs", labelKey: "tireStorageNavActivityLogs" },
];

// ── Component ─────────────────────────────────────────
// Exceeds 200 lines because this owns the full create/edit lifecycle:
// modal state, init queries, form, scroll-spy, mutation, and section composition.
export const TireStorageCreateSlideover = ({
  open,
  onClose,
  companyId,
  shopId,
  itemId = null,
  onCreateSuccess,
}: TireStorageCreateSlideoverProps) => {
  const t = useTranslations("catalog");
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Partial<Record<SectionId, HTMLDivElement | null>>>({});
  const [activeSection, setActiveSection] = useState<SectionId>("basicInfo");
  const isEditMode = Boolean(itemId);
  const ready = companyId != null && shopId != null;

  const form = useForm<TireStorageCreateFormValues>({
    mode: "onBlur",
    resolver: zodResolver(tireStorageCreateFormSchema),
    defaultValues: getTireStorageCreateDefaultValues(),
  });

  // ── Queries (stubbed) ────────────────────────────────────────

  const categoriesQuery = { data: undefined as unknown[] | undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };
  const inspectionsQuery = { data: undefined as unknown[] | undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };
  const initQuery = { data: undefined as { item?: unknown } | undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  // ── Effects ────────────────────────────────────────

  useEffect(() => {
    if (!open) {
      form.reset(getTireStorageCreateDefaultValues());
      setActiveSection("basicInfo");
    }
  }, [form, open]);

  useEffect(() => {
    if (!open || !isEditMode) return;
    const item = initQuery.data?.item;
    if (!item) return;
    form.reset(mapCatalogItemToTireStorageFormValues(item));
  }, [form, initQuery.data?.item, isEditMode, open]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && open) onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, open]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || !open) return;
    const el = container;

    function updateActive() {
      const threshold = el.scrollTop + el.clientHeight * 0.35;
      let best: SectionId = "basicInfo";
      for (const { id } of NAV_SECTIONS) {
        const ref = sectionRefs.current[id];
        if (ref && ref.offsetTop <= threshold) best = id;
      }
      setActiveSection(best);
    }

    updateActive();
    el.addEventListener("scroll", updateActive, { passive: true });
    return () => el.removeEventListener("scroll", updateActive);
  }, [open]);

  function scrollToSection(id: SectionId) {
    const el = sectionRefs.current[id];
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    setActiveSection(id);
  }

  // ── Mutation ───────────────────────────────────────

  const primaryCategory = categoriesQuery.data?.[0] ?? null;

  const saveMutation = useMutation({
    mutationFn: async (values: TireStorageCreateFormValues) => {
      if (!shopId) throw new Error("Missing shop");
      mapTireStorageCreateFormToPayload(values, primaryCategory);
      await new Promise((resolve) => setTimeout(resolve, 300));
      return { _id: itemId ?? `new-${Date.now()}` } as { _id: string };
    },
    onSuccess: async (savedItem) => {
      toast.success(t(isEditMode ? "tireStorageEditSuccess" : "tireStorageCreateSuccess"));
      if (!isEditMode && savedItem?._id) onCreateSuccess?.(savedItem._id);
      onClose();
    },
    onError: (error: Error) => {
      toast.error(t(isEditMode ? "tireStorageEditError" : "tireStorageCreateError", { message: error.message }));
    },
  });

  const onSubmit = form.handleSubmit((values) => saveMutation.mutate(values));
  const loading = saveMutation.isPending;
  const formDisabled = !ready || loading || (isEditMode && initQuery.isLoading);

  const inspections = inspectionsQuery.data ?? [];

  return (
    <FormProvider {...form}>
      <CatalogItemDialogShell
        open={open}
        onClose={onClose}
        ariaLabelledBy="tire-storage-create-title"
        closeAriaLabel={t("tireStorageClose")}
        title={isEditMode ? t("tireStorageEditTitle") : t("tireStorageCreateTitle")}
        subtitle={t("tireStorageCreateSubtitle")}
        dataTestId="tire-storage-create-slideover"
        sections={NAV_SECTIONS.map((s) => ({ id: s.id, label: t(s.labelKey) }))}
        activeSectionId={activeSection}
        onSectionSelect={(id) => scrollToSection(id as SectionId)}
        body={
          <form onSubmit={(e) => void onSubmit(e)}>
            <div ref={scrollContainerRef}>
              {inspectionsQuery.isLoading || categoriesQuery.isLoading ? (
                <p className="m-4 text-sm text-slate-500 dark:text-slate-400">
                  {t("tireStorageLoadingInit")}
                </p>
              ) : null}
              {inspectionsQuery.isError ? (
                <p className="m-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300" role="alert">
                  {t("tireStorageLoadError")}
                </p>
              ) : null}

              <div
                ref={(el) => { sectionRefs.current.basicInfo = el; }}
              >
                <TireStorageBasicSection
                  disabled={formDisabled}
                  inspections={inspections}
                />
              </div>

              <div
                ref={(el) => {
                  sectionRefs.current.classification = el;
                  sectionRefs.current.settings = el;
                  sectionRefs.current.notes = el;
                }}
              >
                <TireStorageSettingsSection
                  disabled={formDisabled}
                  category={primaryCategory}
                  companyId={companyId}
                  shopId={shopId}
                />
              </div>

              <div
                ref={(el) => { sectionRefs.current.activityLogs = el; }}
                className="border-t border-slate-200 px-6 py-8 dark:border-navy-700"
              >
                <h3 className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {t("tireStorageNavActivityLogs")}
                </h3>
                <div className="flex items-center justify-center p-6 text-sm text-slate-400">
                  {t("tireStorageActivityLogsEmpty")}
                </div>
              </div>
            </div>
          </form>
        }
        footerRight={
          <>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              {t("tireStorageCancel")}
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={formDisabled}
              loading={loading}
            >
              {isEditMode ? t("tireStorageSaveChanges") : t("tireStorageSave")}
            </Button>
          </>
        }
      />
    </FormProvider>
  );
};
