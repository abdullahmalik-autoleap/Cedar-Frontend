"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { type UseFormReturn, FormProvider, useForm, useWatch, type Resolver } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { TranslatableField } from "@/shared/components/ui/translatable-field";
import { useCatalogLanguages } from "@/features/catalog";
import {
  CONCERN_TYPE_VALUES,
  getConcernTypeLabelKey,
} from "@/shared/lib/concern-types";

import { ConcernLinkedItemsPicker } from "@/features/concerns/components/concern-linked-items-picker";
import { useCreateConcern } from "@/features/concerns/hooks/use-create-concern";
import { useUpdateConcern } from "@/features/concerns/hooks/use-update-concern";
import {
  concernSchema,
  getDefaultConcernFormValues,
  mapConcernSchemaToPayload,
  mapConcernToFormValues,
  type ConcernSchemaValues,
} from "@/features/concerns/lib/concern-schema";
import type { Concern } from "@/features/concerns/types";

interface ConcernCreateSlideoverProps {
  open: boolean;
  onClose: () => void;
  companyId: string | null;
  shopId: string | null;
  concern: Concern | null;
}

export const ConcernCreateSlideover = ({
  open,
  onClose,
  companyId,
  shopId,
  concern,
}: ConcernCreateSlideoverProps) => {
  const t = useTranslations("catalog");
  const isEditMode = concern != null;
  const { isActive: isLangActive } = useCatalogLanguages();
  const createMutation = useCreateConcern({ companyId, shopId });
  const updateMutation = useUpdateConcern({ companyId, shopId });
  const form = useForm<ConcernSchemaValues>({
    mode: "onBlur",
    resolver: zodResolver(concernSchema) as Resolver<ConcernSchemaValues>,
    defaultValues: getDefaultConcernFormValues(),
  });

  useEffect(() => {
    if (!open) {
      form.reset(getDefaultConcernFormValues());
      return;
    }
    if (concern) {
      form.reset(mapConcernToFormValues(concern));
      return;
    }
    form.reset(getDefaultConcernFormValues());
  }, [concern, form, open]);

  const isSaving = createMutation.isPending || updateMutation.isPending;
  const linkedItems = useWatch({
    control: form.control,
    name: "linkedItems",
    defaultValue: [],
  });

  const enActive = isLangActive("en");
  const frActive = isLangActive("fr");
  const esActive = isLangActive("es");

  const [watchedName, watchedDescription] = useWatch({
    control: form.control,
    name: ["name", "description"],
  });
  const nameText = typeof watchedName === "string" ? watchedName : "";
  const descriptionText = typeof watchedDescription === "string" ? watchedDescription : "";

  async function onSubmit(values: ConcernSchemaValues) {
    const payload = mapConcernSchemaToPayload(values);
    try {
      if (isEditMode && concern) {
        await updateMutation.mutateAsync({ concernId: concern.id, body: payload });
        toast.success(t("concernsUpdatedToast"));
      } else {
        await createMutation.mutateAsync(payload);
        toast.success(t("concernsCreatedToast"));
      }
      onClose();
    } catch (error) {
      const message = error instanceof Error ? error.message : t("concernsSaveError");
      toast.error(message);
    }
  }

  if (!open || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-3 md:p-6">
      <div className="flex h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-navy-600 dark:bg-navy-900">
        <header className="flex items-center justify-between border-b border-slate-200 bg-slate-800 px-6 py-4 dark:border-navy-600 dark:bg-navy-950">
          <div>
            <h2 className="text-base font-semibold text-white">
              {isEditMode ? t("concernsEditTitle") : t("concernsCreateTitle")}
            </h2>
            <p className="mt-1 text-sm text-slate-300">{t("concernsCreateSubtitle")}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("partCreateClose")}
            className="rounded-full p-1.5 text-slate-300 hover:bg-slate-700"
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        </header>

        <FormProvider {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            data-testid="concern-create-slideover"
            className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 py-5"
          >
            <div className="space-y-4">
              {/* ── Name ─────────────────────────────────────────── */}
              {enActive && frActive && (
                <TranslatableField<ConcernSchemaValues>
                  sourceName="name"
                  targetName="nameFR"
                  sourceLabel={t("concernsNameEnLabel")}
                  targetLabel={t("concernsNameFrLabel")}
                  sourceId="concern-name-en"
                  targetId="concern-name-fr"
                  sourceLang="en"
                  targetLang="fr"
                  copyLabel={t("laborCreateCopyFrench")}
                  translateLabel={t("translateWithAi")}
                  retranslateLabel={t("retranslateWithAi")}
                  sourceChangedLabel={t("translationSourceChanged")}
                  translationErrorLabel={t("translationFailedInline")}
                  sourceErrorMessage={form.formState.errors.name?.message ? t("concernsNameRequired") : undefined}
                />
              )}

              {enActive && !frActive && esActive && (
                <TranslatableField<ConcernSchemaValues>
                  sourceName="name"
                  targetName="nameES"
                  sourceLabel={t("concernsNameEnLabel")}
                  targetLabel={t("concernsNameEsLabel")}
                  sourceId="concern-name-en"
                  targetId="concern-name-es"
                  sourceLang="en"
                  targetLang="es"
                  copyLabel={t("laborCreateCopyFrench")}
                  translateLabel={t("translateWithAi")}
                  retranslateLabel={t("retranslateWithAi")}
                  sourceChangedLabel={t("translationSourceChanged")}
                  translationErrorLabel={t("translationFailedInline")}
                  sourceErrorMessage={form.formState.errors.name?.message ? t("concernsNameRequired") : undefined}
                />
              )}

              {enActive && frActive && esActive && (
                <TranslatableField<ConcernSchemaValues>
                  sourceName="name"
                  targetName="nameES"
                  sourceLabel={t("concernsNameEnLabel")}
                  targetLabel={t("concernsNameEsLabel")}
                  sourceId="concern-name-en-es-readonly"
                  targetId="concern-name-es"
                  sourceLang="en"
                  targetLang="es"
                  sourceReadOnlyValue={nameText}
                  copyLabel={t("laborCreateCopyFrench")}
                  translateLabel={t("translateWithAi")}
                  retranslateLabel={t("retranslateWithAi")}
                  sourceChangedLabel={t("translationSourceChanged")}
                  translationErrorLabel={t("translationFailedInline")}
                />
              )}

              {(enActive && !frActive && !esActive) && (
                <ConcernPlainField
                  id="concern-name-en"
                  label={t("concernsNameEnLabel")}
                  lang="EN"
                  fieldName="name"
                  form={form}
                  errorMessage={form.formState.errors.name?.message ? t("concernsNameRequired") : undefined}
                />
              )}

              {!enActive && (frActive || esActive) && (
                <div className="space-y-3">
                  {frActive && (
                    <ConcernPlainField
                      id="concern-name-fr"
                      label={t("concernsNameFrLabel")}
                      lang="FR"
                      fieldName="nameFR"
                      form={form}
                    />
                  )}
                  {esActive && (
                    <ConcernPlainField
                      id="concern-name-es"
                      label={t("concernsNameEsLabel")}
                      lang="ES"
                      fieldName="nameES"
                      form={form}
                    />
                  )}
                </div>
              )}

              {/* ── Description ──────────────────────────────────── */}
              {enActive && frActive && (
                <TranslatableField<ConcernSchemaValues>
                  sourceName="description"
                  targetName="descriptionFR"
                  sourceLabel={t("concernsDescriptionEnLabel")}
                  targetLabel={t("concernsDescriptionFrLabel")}
                  sourceId="concern-description-en"
                  targetId="concern-description-fr"
                  sourceLang="en"
                  targetLang="fr"
                  multiline
                  rows={4}
                  copyLabel={t("laborCreateCopyFrench")}
                  translateLabel={t("translateWithAi")}
                  retranslateLabel={t("retranslateWithAi")}
                  sourceChangedLabel={t("translationSourceChanged")}
                  translationErrorLabel={t("translationFailedInline")}
                />
              )}

              {enActive && !frActive && esActive && (
                <TranslatableField<ConcernSchemaValues>
                  sourceName="description"
                  targetName="descriptionES"
                  sourceLabel={t("concernsDescriptionEnLabel")}
                  targetLabel={t("concernsDescriptionEsLabel")}
                  sourceId="concern-description-en"
                  targetId="concern-description-es"
                  sourceLang="en"
                  targetLang="es"
                  multiline
                  rows={4}
                  copyLabel={t("laborCreateCopyFrench")}
                  translateLabel={t("translateWithAi")}
                  retranslateLabel={t("retranslateWithAi")}
                  sourceChangedLabel={t("translationSourceChanged")}
                  translationErrorLabel={t("translationFailedInline")}
                />
              )}

              {enActive && frActive && esActive && (
                <TranslatableField<ConcernSchemaValues>
                  sourceName="description"
                  targetName="descriptionES"
                  sourceLabel={t("concernsDescriptionEnLabel")}
                  targetLabel={t("concernsDescriptionEsLabel")}
                  sourceId="concern-description-en-es-readonly"
                  targetId="concern-description-es"
                  sourceLang="en"
                  targetLang="es"
                  sourceReadOnlyValue={descriptionText}
                  multiline
                  rows={4}
                  copyLabel={t("laborCreateCopyFrench")}
                  translateLabel={t("translateWithAi")}
                  retranslateLabel={t("retranslateWithAi")}
                  sourceChangedLabel={t("translationSourceChanged")}
                  translationErrorLabel={t("translationFailedInline")}
                />
              )}

              {enActive && !frActive && !esActive && (
                <ConcernPlainField
                  id="concern-description-en"
                  label={t("concernsDescriptionEnLabel")}
                  lang="EN"
                  fieldName="description"
                  form={form}
                  multiline
                  rows={4}
                />
              )}

              {!enActive && (frActive || esActive) && (
                <div className="space-y-3">
                  {frActive && (
                    <ConcernPlainField
                      id="concern-description-fr"
                      label={t("concernsDescriptionFrLabel")}
                      lang="FR"
                      fieldName="descriptionFR"
                      form={form}
                      multiline
                      rows={4}
                    />
                  )}
                  {esActive && (
                    <ConcernPlainField
                      id="concern-description-es"
                      label={t("concernsDescriptionEsLabel")}
                      lang="ES"
                      fieldName="descriptionES"
                      form={form}
                      multiline
                      rows={4}
                    />
                  )}
                </div>
              )}

              <div className="space-y-2">
                <label
                  htmlFor="concern-type"
                  className="text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  {t("concernsTypeLabel")}
                </label>
                <select
                  id="concern-type"
                  {...form.register("concernType")}
                  className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-900 shadow-xs focus:border-teal-700 focus:outline-none dark:border-navy-600 dark:bg-navy-500 dark:text-slate-100"
                >
                  {CONCERN_TYPE_VALUES.map((concernType) => (
                    <option key={concernType} value={concernType}>
                      {t(getConcernTypeLabelKey(concernType))}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  {t("concernsScopeLabel")}
                </label>
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-sm text-slate-700 dark:border-navy-600 dark:text-slate-200">
                    <input type="radio" value="company" {...form.register("scope")} />
                    {t("concernsScopeCompany")}
                  </label>
                  <label className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-sm text-slate-700 dark:border-navy-600 dark:text-slate-200">
                    <input type="radio" value="shop" {...form.register("scope")} />
                    {t("concernsScopeShop")}
                  </label>
                </div>
              </div>
              <ConcernLinkedItemsPicker
                companyId={companyId}
                shopId={shopId}
                concernId={concern?.id ?? null}
                value={linkedItems ?? []}
                onChange={(items) =>
                  form.setValue("linkedItems", items, {
                    shouldDirty: true,
                  })
                }
              />
            </div>

            <footer className="mt-6 flex justify-end gap-2 border-t border-slate-200 pt-4 dark:border-navy-600">
              <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
                {t("partCreateCancel")}
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving
                  ? t("concernsSaving")
                  : isEditMode
                    ? t("concernsSaveChanges")
                    : t("concernsCreateButton")}
              </Button>
            </footer>
          </form>
        </FormProvider>
      </div>
    </div>,
    document.body,
  );
};

// ── Internal plain-language field ─────────────────────

const plainInputClassName =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-700/20 disabled:cursor-not-allowed disabled:opacity-70 dark:border-gray-600 dark:bg-gray-950 dark:text-gray-100 dark:focus:border-teal-400 dark:focus:ring-teal-400/30";

interface ConcernPlainFieldProps {
  id: string;
  label: string;
  lang: string;
  fieldName: keyof ConcernSchemaValues;
  form: UseFormReturn<ConcernSchemaValues>;
  multiline?: boolean;
  rows?: number;
  errorMessage?: string;
}

function ConcernPlainField({ id, label, lang, fieldName, form, multiline = false, rows = 3, errorMessage }: ConcernPlainFieldProps) {
  return (
    <div>
      <div className="mb-1 flex items-center gap-2">
        <span className="inline-flex h-5 items-center rounded-full bg-slate-100 px-2 text-[11px] font-medium uppercase tracking-wide text-slate-700 dark:bg-slate-800 dark:text-slate-200">
          {lang}
        </span>
        <label htmlFor={id} className="text-sm font-medium text-gray-700 dark:text-gray-200">
          {label}
        </label>
      </div>
      {multiline ? (
        <textarea id={id} rows={rows} className={plainInputClassName} {...form.register(fieldName)} />
      ) : (
        <input id={id} className={plainInputClassName} {...form.register(fieldName)} />
      )}
      {errorMessage ? (
        <p className="mt-1 text-xs text-red-600 dark:text-red-400" role="alert">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
