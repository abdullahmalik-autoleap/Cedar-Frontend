"use client";

import { useTranslations } from "next-intl";

import { defaultLocale, getCurrencyCode } from "@/i18n/config";
import { useFormContext, useWatch } from "react-hook-form";

import { Input } from "@/shared/components/ui/input";

import {
  hasLaborEstimatedHoursWarning,
  type LaborCreateFormValues,
} from "@/features/catalog/lib/labor-create-schema";
import { CatalogTranslatableFields } from "./catalog-translatable-fields";
import type { CatalogLaborInitPricing } from "@/features/catalog/lib/catalog-api-types";

interface LaborCreatePricingSectionProps {
  pricings: CatalogLaborInitPricing[];
  disabled: boolean;
}

function toMoney(value: number): string {
  if (!Number.isFinite(value)) return "$0.00";
  return new Intl.NumberFormat(defaultLocale, { style: "currency", currency: getCurrencyCode(defaultLocale) }).format(value);
}

export function LaborCreatePricingSection({
  pricings,
  disabled,
}: LaborCreatePricingSectionProps) {
  const t = useTranslations("catalog");
  const form = useFormContext<LaborCreateFormValues>();

  const [billRate, billableHours, costRate, costEstimatedHours] = useWatch({
    control: form.control,
    name: ["billRate", "billableHours", "costRate", "costEstimatedHours"],
  });

  const priceTotal = (billRate || 0) * (billableHours || 0);
  const costTotal = (costRate || 0) * (costEstimatedHours || 0);
  const showEstimatedWarning = hasLaborEstimatedHoursWarning({
    billableHours: billableHours || 0,
    costEstimatedHours: costEstimatedHours || 0,
  });
  const titleErrorKey =
    form.formState.errors.title?.message === "duplicateTitle"
      ? "laborCreateTitleDuplicateError"
      : "laborCreateTitleError";

  return (
    <section className="space-y-6">
      <div className="space-y-3">
        <CatalogTranslatableFields<LaborCreateFormValues>
          sourceName="title"
          frName="titleFR"
          esName="titleES"
          sourceLabel={t("laborCreateTitleLabel")}
          frLabel={t("laborCreateTitleFrLabel")}
          esLabel={t("laborCreateTitleEsLabel")}
          sourceId="labor-create-title"
          frId="labor-create-title-fr"
          esId="labor-create-title-es"
          disabled={disabled}
          copyLabel={t("laborCreateCopyFrench")}
          translateLabel={t("translateWithAi")}
          retranslateLabel={t("retranslateWithAi")}
          sourceChangedLabel={t("translationSourceChanged")}
          translationErrorLabel={t("translationFailedInline")}
          sourceErrorMessage={form.formState.errors.title ? t(titleErrorKey) : undefined}
        />

        <CatalogTranslatableFields<LaborCreateFormValues>
          sourceName="description"
          frName="descriptionFR"
          esName="descriptionES"
          sourceLabel={t("laborCreateDescriptionLabel")}
          frLabel={t("laborCreateDescriptionFrLabel")}
          esLabel={t("laborCreateDescriptionEsLabel")}
          sourceId="labor-create-description"
          frId="labor-create-description-fr"
          esId="labor-create-description-es"
          disabled={disabled}
          multiline
          rows={3}
          copyLabel={t("laborCreateCopyFrench")}
          translateLabel={t("translateWithAi")}
          retranslateLabel={t("retranslateWithAi")}
          sourceChangedLabel={t("translationSourceChanged")}
          translationErrorLabel={t("translationFailedInline")}
        />

        <div>
          <label
            htmlFor="labor-create-code"
            className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200"
          >
            {t("laborCreateCodeLabel")}
          </label>
          <Input
            id="labor-create-code"
            autoComplete="off"
            disabled={disabled}
            {...form.register("code")}
          />
        </div>
      </div>

      <div className="space-y-3 border-t border-gray-100 pt-4 dark:border-gray-800">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
          {t("laborCreatePricingSection")}
        </h3>

        <div>
          <label
            htmlFor="labor-create-pricing-id"
            className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200"
          >
            {t("laborCreateRatePresetLabel")}
          </label>
          <select
            id="labor-create-pricing-id"
            disabled={disabled}
            className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm dark:border-gray-600 dark:bg-gray-950 dark:text-gray-100"
            {...form.register("pricingId")}
            onChange={(event) => {
              form.setValue("pricingId", event.target.value);
              const selected = pricings.find((entry) => entry._id === event.target.value);
              if (selected?.rate != null) {
                form.setValue("billRate", selected.rate, { shouldDirty: true, shouldValidate: true });
              }
            }}
          >
            <option value="">{t("laborCreateRatePresetPlaceholder")}</option>
            {pricings.map((entry) => (
              <option key={entry._id} value={entry._id}>
                {entry.name}
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-lg border border-gray-100 bg-slate-50 p-4 dark:border-gray-700 dark:bg-gray-900/50">
          <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-end">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                {t("laborCreateBillRateLabel")}
              </label>
              <Input
                id="labor-create-bill-rate"
                type="number"
                step="0.01"
                disabled={disabled}
                aria-invalid={Boolean(form.formState.errors.billRate)}
                {...form.register("billRate", { valueAsNumber: true })}
              />
              {form.formState.errors.billRate ? (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400" role="alert">
                  {t("laborCreateBillRateError")}
                </p>
              ) : null}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                {t("laborCreateBillableHoursLabel")}
              </label>
              <Input
                id="labor-create-billable-hours"
                type="number"
                step="0.1"
                disabled={disabled}
                aria-invalid={Boolean(form.formState.errors.billableHours)}
                {...form.register("billableHours", { valueAsNumber: true })}
              />
              {form.formState.errors.billableHours ? (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400" role="alert">
                  {t("laborCreateBillableHoursError")}
                </p>
              ) : null}
            </div>
            <div className="pb-1 text-right">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                {t("laborCreatePriceTotalLabel")}
              </p>
              <p className="font-mono text-xl font-semibold text-gray-900 dark:text-gray-100">
                {toMoney(priceTotal)}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-gray-100 p-4 dark:border-gray-700">
          <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-end">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                {t("laborCreateCostRateLabel")}
              </label>
              <Input
                id="labor-create-cost-rate"
                type="number"
                step="0.01"
                disabled={disabled}
                aria-invalid={Boolean(form.formState.errors.costRate)}
                {...form.register("costRate", { valueAsNumber: true })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                {t("laborCreateEstimatedHoursLabel")}
              </label>
              <Input
                id="labor-create-estimated-hours"
                type="number"
                step="0.1"
                disabled={disabled}
                aria-invalid={Boolean(form.formState.errors.costEstimatedHours)}
                {...form.register("costEstimatedHours", { valueAsNumber: true })}
              />
            </div>
            <div className="pb-1 text-right">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                {t("laborCreateCostTotalLabel")}
              </p>
              <p className="font-mono text-sm font-semibold text-gray-900 dark:text-gray-100">
                {toMoney(costTotal)}
              </p>
            </div>
          </div>

          {showEstimatedWarning ? (
            <p className="mt-3 rounded-full bg-amber-50 px-3 py-1 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
              {t("laborCreateEstimatedWarning")}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
