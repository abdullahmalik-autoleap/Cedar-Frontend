"use client"; // Client: portal, form state, queries, mutations

// ── Imports ──────────────────────────────────────────

import { useEffect, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";

import {
  bundleCreateFormSchema,
  getBundleCreateDefaultValues,
  mapCatalogItemToBundleFormValues,
  type BundleCreateFormValues,
} from "@/features/catalog/lib/bundle-create-schema";
import { mapBundleCreateFormToPayload } from "@/features/catalog/lib/map-bundle-create-payload";
import { CatalogItemDialogShell } from "@/features/catalog/components/catalog-item-dialog-shell";
import { BundleSubItemsTable } from "@/features/catalog/components/bundle-sub-items-table";

// ── Types ────────────────────────────────────────────

export interface BundleCreateSlideoverProps {
  open: boolean;
  onClose: () => void;
  companyId: string | null;
  shopId: string | null;
  itemId?: string | null;
  onCreateSuccess?: (itemId: string) => void;
}

type SectionId = "basicInfo" | "activityLogs";

const NAV_SECTIONS: Array<{ id: SectionId; labelKey: string }> = [
  { id: "basicInfo", labelKey: "bundleNavBasicInfo" },
  { id: "activityLogs", labelKey: "bundleNavActivityLogs" },
];

// ── Component ─────────────────────────────────────────
// Exceeds 200 lines: owns full create/edit lifecycle — init query, form,
// scroll-spy nav, active-toggle in header, mutation, and section composition.
export const BundleCreateSlideover = ({
  open,
  onClose,
  companyId,
  shopId,
  itemId = null,
  onCreateSuccess,
}: BundleCreateSlideoverProps) => {
  const t = useTranslations("catalog");
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Partial<Record<SectionId, HTMLDivElement | null>>>({});
  const [activeSection, setActiveSection] = useState<SectionId>("basicInfo");
  const isEditMode = Boolean(itemId);
  const ready = companyId != null && shopId != null;

  const form = useForm<BundleCreateFormValues>({
    mode: "onBlur",
    resolver: zodResolver(bundleCreateFormSchema),
    defaultValues: getBundleCreateDefaultValues(),
  });

  const { register, handleSubmit, reset, setValue, control, formState: { errors } } = form;

  const statusValue = useWatch({ control, name: "status" });
  const flatRate = useWatch({ control, name: "flatRate" });
  const subItems = useWatch({ control, name: "subItems" });
  const displayDescOnOrder = useWatch({ control, name: "displayDescOnOrder" });
  const displayHoursOnOrder = useWatch({ control, name: "displayHoursOnOrder" });

  const totalCost = subItems.reduce((a, si) => a + si.cost * si.count, 0);
  const totalAmount = subItems.reduce((a, si) => a + si.price * si.count, 0);

  // ── Init query ─────────────────────────────────────

  const initQuery = { data: undefined as Record<string, unknown> | undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  const partLookQuery = { data: undefined as unknown[] | undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  // ── Reset effects ──────────────────────────────────

  useEffect(() => {
    if (!open) {
      reset(getBundleCreateDefaultValues());
      setActiveSection("basicInfo");
    }
  }, [open, reset]);

  useEffect(() => {
    if (!open || !isEditMode) return;
    const item = initQuery.data?.item;
    if (!item) return;
    reset(mapCatalogItemToBundleFormValues(item));
  }, [form, initQuery.data?.item, isEditMode, open, reset]);

  // ── Keyboard close ─────────────────────────────────

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && open) onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, open]);

  // ── Scroll-spy nav ─────────────────────────────────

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

  const saveMutation = { mutate: (() => {}) as (...args: unknown[]) => void, mutateAsync: (async () => ({})) as (...args: unknown[]) => Promise<unknown>, isPending: false, isError: false, error: null, reset: () => {} };

  const onSubmit = handleSubmit((values) => saveMutation.mutate(values));
  const loading = saveMutation.isPending;
  const formDisabled = !ready || loading || (isEditMode && initQuery.isLoading);

  const textareaClass =
    "w-full resize-y rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-teal-600 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:border-navy-600 dark:bg-navy-800 dark:text-slate-200";

  return (
    <FormProvider {...form}>
      <CatalogItemDialogShell
        open={open}
        onClose={onClose}
        ariaLabelledBy="bundle-create-title"
        closeAriaLabel={t("bundleClose")}
        title={isEditMode ? t("bundleEditTitle") : t("bundleCreateTitle")}
        dataTestId="bundle-create-slideover"
        sections={NAV_SECTIONS.map((s) => ({ id: s.id, label: t(s.labelKey) }))}
        activeSectionId={activeSection}
        onSectionSelect={(id) => scrollToSection(id as SectionId)}
        headerExtra={
          <label className="flex cursor-pointer items-center gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={statusValue}
              onClick={() => setValue("status", !statusValue, { shouldDirty: true })}
              disabled={formDisabled}
              className={[
                "relative inline-flex h-5 w-9 flex-shrink-0 rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2",
                statusValue ? "bg-teal-600" : "bg-slate-300 dark:bg-slate-600",
                formDisabled ? "cursor-not-allowed opacity-50" : "",
              ].join(" ")}
            >
              <span
                className={[
                  "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition-transform",
                  statusValue ? "translate-x-4" : "translate-x-0",
                ].join(" ")}
              />
            </button>
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {t("bundleActiveLabel")}
            </span>
          </label>
        }
        body={
          <form onSubmit={(e) => void onSubmit(e)}>
            <div ref={scrollContainerRef}>
              {initQuery.isError && (
                <p className="m-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300" role="alert">
                  {t("bundleLoadError")}
                </p>
              )}

              {/* Basic info section */}
              <div
                ref={(el) => { sectionRefs.current.basicInfo = el; }}
                className="divide-y divide-slate-100 dark:divide-navy-700"
              >
                {/* Names row */}
                <div className="px-6 py-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {t("bundleNameEN")} <span className="text-red-500">*</span>
                      </label>
                      <Input
                        {...register("title")}
                        disabled={formDisabled}
                        placeholder={t("bundleNameENPlaceholder")}
                        aria-invalid={!!errors.title}
                      />
                      {errors.title && (
                        <p className="mt-1 text-xs text-red-600" role="alert">{errors.title.message}</p>
                      )}
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {t("bundleNameFR")}
                      </label>
                      <Input
                        {...register("titleFR")}
                        disabled={formDisabled}
                        placeholder={t("bundleNameFRPlaceholder")}
                      />
                    </div>
                  </div>

                  {/* Descriptions */}
                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {t("bundleDescEN")}
                      </label>
                      <textarea
                        {...register("description")}
                        disabled={formDisabled}
                        rows={2}
                        placeholder={t("bundleDescENPlaceholder")}
                        className={textareaClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {t("bundleDescFR")}
                      </label>
                      <textarea
                        {...register("descriptionFR")}
                        disabled={formDisabled}
                        rows={2}
                        placeholder={t("bundleDescFRPlaceholder")}
                        className={textareaClass}
                      />
                    </div>
                  </div>

                  {/* Display toggles */}
                  <div className="mt-4 flex flex-wrap gap-6">
                    {(
                      [
                        { field: "displayDescOnOrder", labelKey: "bundleDisplayDesc" },
                        { field: "displayHoursOnOrder", labelKey: "bundleDisplayQty" },
                      ] as const
                    ).map(({ field, labelKey }) => {
                      const toggleValues = { displayDescOnOrder, displayHoursOnOrder };
                      const val = toggleValues[field];
                      return (
                        <label key={field} className="flex cursor-pointer items-center gap-2">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={val}
                            onClick={() => setValue(field, !val, { shouldDirty: true })}
                            disabled={formDisabled}
                            className={[
                              "relative inline-flex h-5 w-9 flex-shrink-0 rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2",
                              val ? "bg-teal-600" : "bg-slate-300 dark:bg-slate-600",
                              formDisabled ? "cursor-not-allowed opacity-50" : "",
                            ].join(" ")}
                          >
                            <span className={["pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition-transform", val ? "translate-x-4" : "translate-x-0"].join(" ")} />
                          </button>
                          <span className="text-sm text-slate-700 dark:text-slate-300">{t(labelKey)}</span>
                        </label>
                      );
                    })}
                  </div>

                  {/* Flat rate + totals */}
                  <div className="mt-4 grid grid-cols-3 gap-4">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {t("bundleFlatRate")}
                      </label>
                      <Input
                        {...register("flatRate", { valueAsNumber: true })}
                        type="number"
                        min={0}
                        step="0.01"
                        disabled={formDisabled}
                        placeholder="0.00"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs text-slate-500 dark:text-slate-400">
                        {t("bundleTotalCost")}
                      </label>
                      <div className="flex items-center rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm tabular-nums text-slate-500 dark:border-navy-600 dark:bg-navy-900 dark:text-slate-400">
                        <span className="mr-1 text-slate-400">$</span>
                        {totalCost.toFixed(2)}
                      </div>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs text-slate-500 dark:text-slate-400">
                        {t("bundleTotalAmount")}
                      </label>
                      <div className="flex items-center rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm tabular-nums text-slate-500 dark:border-navy-600 dark:bg-navy-900 dark:text-slate-400">
                        <span className="mr-1 text-slate-400">$</span>
                        {totalAmount.toFixed(2)}
                      </div>
                    </div>
                  </div>
                  {flatRate > 0 && totalAmount > 0 && (
                    <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                      {t("bundleFlatRateHint", { flatRate: flatRate.toFixed(2), total: totalAmount.toFixed(2) })}
                    </p>
                  )}
                </div>

                {/* Individual items */}
                <div className="px-6 py-5">
                  <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {t("bundleIndividualItems")}
                  </h3>
                  <BundleSubItemsTable
                    disabled={formDisabled}
                    companyId={companyId}
                    shopId={shopId}
                    partLookItems={partLookQuery.data ?? []}
                  />
                </div>
              </div>

              {/* Activity logs section */}
              <div
                ref={(el) => { sectionRefs.current.activityLogs = el; }}
                className="border-t border-slate-200 px-6 py-8 dark:border-navy-700"
              >
                <h3 className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {t("bundleNavActivityLogs")}
                </h3>
                <div className="flex items-center justify-center p-6 text-sm text-slate-400">
                  {t("bundleActivityLogsEmpty")}
                </div>
              </div>
            </div>
          </form>
        }
        footerRight={
          <>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              {t("bundleCancel")}
            </Button>
            <Button
              type="submit"
              variant="primary"
              onClick={(e) => { e.preventDefault(); void onSubmit(); }}
              disabled={formDisabled}
              loading={loading}
            >
              {isEditMode ? t("bundleSaveChanges") : t("bundleSave")}
            </Button>
          </>
        }
      />
    </FormProvider>
  );
};
