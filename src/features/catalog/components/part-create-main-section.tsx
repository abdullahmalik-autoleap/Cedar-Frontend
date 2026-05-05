"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";

import { defaultLocale, getCurrencyCode } from "@/i18n/config";
import { useFormContext, useWatch } from "react-hook-form";

import { Input } from "@/shared/components/ui/input";

import type { PartCreateFormValues } from "@/features/catalog/lib/part-create-schema";
import { CatalogTranslatableFields } from "./catalog-translatable-fields";

interface PartCreateMainSectionProps {
  disabled: boolean;
  onSectionRef?: (id: "identity" | "description" | "pricing", el: HTMLDivElement | null) => void;
}

function toMoney(value: number): string {
  if (!Number.isFinite(value)) return "$0.00";
  return new Intl.NumberFormat(defaultLocale, { style: "currency", currency: getCurrencyCode(defaultLocale) }).format(value);
}

export function PartCreateMainSection({ disabled, onSectionRef }: PartCreateMainSectionProps) {
  const t = useTranslations("catalog");
  const form = useFormContext<PartCreateFormValues>();
  const [cost, price, hasCore, coreCost] = useWatch({
    control: form.control,
    name: ["cost", "price", "hasCore", "coreCost"],
  });

  const profit = (price || 0) - (cost || 0);
  const margin = (price || 0) > 0 ? (profit / (price || 0)) * 100 : 0;
  const marginToneClass =
    margin < 0
      ? "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-200"
      : margin < 20
        ? "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-200"
        : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-200";
  const titleErrorKey =
    form.formState.errors.title?.message === "duplicateTitle"
      ? "partCreateTitleDuplicateError"
      : "partCreateTitleError";

  useEffect(() => {
    const nextMarkup = (cost || 0) > 0 ? (((price || 0) - (cost || 0)) / (cost || 0)) * 100 : 0;
    form.setValue("markUp", Number.isFinite(nextMarkup) ? nextMarkup : 0, { shouldDirty: true });
  }, [cost, form, price]);

  return (
    <section>
      <div
        ref={(el) => onSectionRef?.("identity", el)}
        className="space-y-3 border-b border-slate-100 px-6 py-5 dark:border-navy-700"
      >
        <CatalogTranslatableFields<PartCreateFormValues>
          sourceName="title"
          frName="titleFR"
          esName="titleES"
          sourceLabel={t("partCreateTitleLabel")}
          frLabel={t("partCreateTitleFrLabel")}
          esLabel={t("partCreateTitleEsLabel")}
          sourceId="part-create-title"
          frId="part-create-title-fr"
          esId="part-create-title-es"
          disabled={disabled}
          copyLabel={t("partCreateCopyFrench")}
          translateLabel={t("translateWithAi")}
          retranslateLabel={t("retranslateWithAi")}
          sourceChangedLabel={t("translationSourceChanged")}
          translationErrorLabel={t("translationFailedInline")}
          sourceErrorMessage={form.formState.errors.title ? t(titleErrorKey) : undefined}
        />

        <div ref={(el) => onSectionRef?.("description", el)}>
          <CatalogTranslatableFields<PartCreateFormValues>
            sourceName="description"
            frName="descriptionFR"
            esName="descriptionES"
            sourceLabel={t("partCreateDescriptionLabel")}
            frLabel={t("partCreateDescriptionFrLabel")}
            esLabel={t("partCreateDescriptionEsLabel")}
            sourceId="part-create-description"
            frId="part-create-description-fr"
            esId="part-create-description-es"
            disabled={disabled}
            multiline
            rows={3}
            copyLabel={t("partCreateCopyFrench")}
            translateLabel={t("translateWithAi")}
            retranslateLabel={t("retranslateWithAi")}
            sourceChangedLabel={t("translationSourceChanged")}
            translationErrorLabel={t("translationFailedInline")}
          />
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <label
              htmlFor="part-create-code"
              className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              {t("partCreateCodeLabel")}
            </label>
            <Input id="part-create-code" autoComplete="off" disabled={disabled} {...form.register("code")} />
          </div>
          <div>
            <label
              htmlFor="part-create-default-qty"
              className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              {t("partCreateDefaultQtyLabel")}
            </label>
            <Input
              id="part-create-default-qty"
              type="number"
              min="1"
              step="1"
              disabled={disabled}
              aria-invalid={Boolean(form.formState.errors.defaultQty)}
              {...form.register("defaultQty", { valueAsNumber: true })}
            />
            {form.formState.errors.defaultQty ? (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400" role="alert">
                {t("partCreateDefaultQtyError")}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div
        ref={(el) => onSectionRef?.("pricing", el)}
        className="space-y-3 px-6 py-5"
      >
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {t("partCreatePricingSection")}
        </h3>
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              {t("partCreateCostLabel")}
            </label>
            <Input
              id="part-create-cost"
              type="number"
              step="0.01"
              disabled={disabled}
              aria-invalid={Boolean(form.formState.errors.cost)}
              {...form.register("cost", { valueAsNumber: true })}
            />
            {form.formState.errors.cost ? (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400" role="alert">
                {t("partCreateCostError")}
              </p>
            ) : null}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              {t("partCreatePriceLabel")}
            </label>
            <Input
              id="part-create-price"
              type="number"
              step="0.01"
              disabled={disabled}
              aria-invalid={Boolean(form.formState.errors.price)}
              {...form.register("price", { valueAsNumber: true })}
            />
            {form.formState.errors.price ? (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400" role="alert">
                {t("partCreatePriceError")}
              </p>
            ) : null}
          </div>
        </div>

        <div className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm ${marginToneClass}`}>
          <p className="font-medium">{t("partCreateMarginLabel", { margin: margin.toFixed(1) })}</p>
          <p className="font-mono">{t("partCreateProfitLabel", { amount: toMoney(profit) })}</p>
        </div>
        <div className="space-y-3 border-t border-slate-100 pt-4 dark:border-navy-700">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {t("partCreateCoreSection")}
        </h3>
        <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
          <input type="checkbox" disabled={disabled} {...form.register("hasCore")} />
          {t("partCreateHasCoreLabel")}
        </label>
        {hasCore ? (
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              {t("partCreateCoreCostLabel")}
            </label>
            <Input
              id="part-create-core-cost"
              type="number"
              step="0.01"
              disabled={disabled}
              aria-invalid={Boolean(form.formState.errors.coreCost)}
              {...form.register("coreCost", { valueAsNumber: true })}
            />
            {form.formState.errors.coreCost ? (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400" role="alert">
                {t("partCreateCoreCostError")}
              </p>
            ) : null}
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {t("partCreateCoreCostPreview", { amount: toMoney(coreCost || 0) })}
            </p>
          </div>
        ) : null}
      </div>
      </div>
    </section>
  );
}

