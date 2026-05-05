"use client";

import { useFormContext, useWatch, type FieldValues, type Path } from "react-hook-form";

import { TranslatableField } from "@/shared/components/ui/translatable-field";
import { useCatalogLanguages } from "@/features/catalog/lib/catalog-language-provider";

// ── Types ────────────────────────────────────────────

interface CatalogTranslatableFieldsProps<TFieldValues extends FieldValues> {
  /** EN source field name */
  sourceName: Path<TFieldValues>;
  /** FR target field name */
  frName: Path<TFieldValues>;
  /** ES target field name */
  esName: Path<TFieldValues>;
  sourceLabel: string;
  frLabel: string;
  esLabel: string;
  sourceId: string;
  frId: string;
  esId: string;
  disabled?: boolean;
  multiline?: boolean;
  rows?: number;
  copyLabel: string;
  translateLabel: string;
  retranslateLabel: string;
  sourceChangedLabel: string;
  translationErrorLabel: string;
  sourceErrorMessage?: string;
  /** Pass when the EN source field is rendered read-only (e.g. in a non-editable context) */
  sourceReadOnlyValue?: string;
}

// ── Helpers ──────────────────────────────────────────

function toInputValue(value: unknown): string {
  return typeof value === "string" ? value : "";
}

const inputClassName =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-700/20 disabled:cursor-not-allowed disabled:opacity-70 dark:border-gray-600 dark:bg-gray-950 dark:text-gray-100 dark:focus:border-teal-400 dark:focus:ring-teal-400/30";

// ── Component ────────────────────────────────────────

/**
 * Renders the correct combination of EN/FR/ES translation fields for a catalog item
 * based on the active language preference from CatalogLanguageProvider.
 *
 * - EN+FR (default): one TranslatableField EN→FR — identical to prior behaviour
 * - EN+ES: one TranslatableField EN→ES
 * - EN+FR+ES: TranslatableField EN→FR + TranslatableField (read-only EN)→ES
 * - FR only: plain FR input
 * - ES only: plain ES input
 * - FR+ES: plain FR input + plain ES input
 * - EN only: plain EN input
 */
export const CatalogTranslatableFields = <TFieldValues extends FieldValues>({
  sourceName,
  frName,
  esName,
  sourceLabel,
  frLabel,
  esLabel,
  sourceId,
  frId,
  esId,
  disabled = false,
  multiline = false,
  rows = 3,
  copyLabel,
  translateLabel,
  retranslateLabel,
  sourceChangedLabel,
  translationErrorLabel,
  sourceErrorMessage,
  sourceReadOnlyValue,
}: CatalogTranslatableFieldsProps<TFieldValues>) => {
  const { isActive } = useCatalogLanguages();
  const form = useFormContext<TFieldValues>();

  const enActive = isActive("en");
  const frActive = isActive("fr");
  const esActive = isActive("es");

  // Watch EN source for read-only display in the second TranslatableField (EN+FR+ES case)
  const sourceValue = useWatch({ control: form.control, name: sourceName });
  const sourceText = sourceReadOnlyValue ?? toInputValue(sourceValue);

  // ── EN + FR (default behavior) ──
  if (enActive && frActive && !esActive) {
    return (
      <TranslatableField<TFieldValues>
        sourceName={sourceName}
        targetName={frName}
        sourceLabel={sourceLabel}
        targetLabel={frLabel}
        sourceId={sourceId}
        targetId={frId}
        sourceLang="en"
        targetLang="fr"
        disabled={disabled}
        multiline={multiline}
        rows={rows}
        copyLabel={copyLabel}
        translateLabel={translateLabel}
        retranslateLabel={retranslateLabel}
        sourceChangedLabel={sourceChangedLabel}
        translationErrorLabel={translationErrorLabel}
        sourceErrorMessage={sourceErrorMessage}
        sourceReadOnlyValue={sourceReadOnlyValue}
      />
    );
  }

  // ── EN + ES ──
  if (enActive && esActive && !frActive) {
    return (
      <TranslatableField<TFieldValues>
        sourceName={sourceName}
        targetName={esName}
        sourceLabel={sourceLabel}
        targetLabel={esLabel}
        sourceId={sourceId}
        targetId={esId}
        sourceLang="en"
        targetLang="es"
        disabled={disabled}
        multiline={multiline}
        rows={rows}
        copyLabel={copyLabel}
        translateLabel={translateLabel}
        retranslateLabel={retranslateLabel}
        sourceChangedLabel={sourceChangedLabel}
        translationErrorLabel={translationErrorLabel}
        sourceErrorMessage={sourceErrorMessage}
        sourceReadOnlyValue={sourceReadOnlyValue}
      />
    );
  }

  // ── EN + FR + ES ──
  if (enActive && frActive && esActive) {
    return (
      <div className="space-y-4">
        <TranslatableField<TFieldValues>
          sourceName={sourceName}
          targetName={frName}
          sourceLabel={sourceLabel}
          targetLabel={frLabel}
          sourceId={sourceId}
          targetId={frId}
          sourceLang="en"
          targetLang="fr"
          disabled={disabled}
          multiline={multiline}
          rows={rows}
          copyLabel={copyLabel}
          translateLabel={translateLabel}
          retranslateLabel={retranslateLabel}
          sourceChangedLabel={sourceChangedLabel}
          translationErrorLabel={translationErrorLabel}
          sourceErrorMessage={sourceErrorMessage}
          sourceReadOnlyValue={sourceReadOnlyValue}
        />
        <TranslatableField<TFieldValues>
          sourceName={sourceName}
          targetName={esName}
          sourceLabel={sourceLabel}
          targetLabel={esLabel}
          sourceId={`${sourceId}-es-readonly`}
          targetId={esId}
          sourceLang="en"
          targetLang="es"
          disabled={disabled}
          multiline={multiline}
          rows={rows}
          copyLabel={copyLabel}
          translateLabel={translateLabel}
          retranslateLabel={retranslateLabel}
          sourceChangedLabel={sourceChangedLabel}
          translationErrorLabel={translationErrorLabel}
          sourceReadOnlyValue={sourceText}
        />
      </div>
    );
  }

  // ── No EN — render plain inputs for FR and/or ES ──
  return (
    <div className="space-y-3">
      {frActive && <PlainLangField id={frId} label={frLabel} lang="FR" fieldName={frName} disabled={disabled} multiline={multiline} rows={rows} />}
      {esActive && <PlainLangField id={esId} label={esLabel} lang="ES" fieldName={esName} disabled={disabled} multiline={multiline} rows={rows} />}
      {enActive && !frActive && !esActive && (
        <PlainLangField id={sourceId} label={sourceLabel} lang="EN" fieldName={sourceName} disabled={disabled} multiline={multiline} rows={rows} errorMessage={sourceErrorMessage} />
      )}
    </div>
  );
};

// ── Internal plain field ──────────────────────────────

interface PlainLangFieldProps<TFieldValues extends FieldValues> {
  id: string;
  label: string;
  lang: string;
  fieldName: Path<TFieldValues>;
  disabled?: boolean;
  multiline?: boolean;
  rows?: number;
  errorMessage?: string;
}

function PlainLangField<TFieldValues extends FieldValues>({
  id,
  label,
  lang,
  fieldName,
  disabled = false,
  multiline = false,
  rows = 3,
  errorMessage,
}: PlainLangFieldProps<TFieldValues>) {
  const form = useFormContext<TFieldValues>();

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
        <textarea id={id} rows={rows} disabled={disabled} className={inputClassName} {...form.register(fieldName)} />
      ) : (
        <input id={id} disabled={disabled} className={inputClassName} {...form.register(fieldName)} />
      )}
      {errorMessage ? (
        <p className="mt-1 text-xs text-red-600 dark:text-red-400" role="alert">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
