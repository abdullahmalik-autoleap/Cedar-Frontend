"use client"; // Client: uses RHF state/watch and AI translation actions.

import { useEffect, useMemo, useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { useLocale } from "next-intl";
import { useFormContext, useWatch, type FieldValues, type Path } from "react-hook-form";

import { useAiTranslation, type TranslationLanguage } from "@/shared/hooks/use-ai-translation";

interface TranslatableFieldProps<TFieldValues extends FieldValues> {
  sourceName: Path<TFieldValues>;
  targetName: Path<TFieldValues>;
  sourceLabel: string;
  targetLabel: string;
  sourceId: string;
  targetId: string;
  sourceBadgeLabel?: string;
  targetBadgeLabel?: string;
  /** BCP-47-style source language for AI translation (default: "en"). */
  sourceLang?: TranslationLanguage;
  /** BCP-47-style target language for AI translation (default: "fr"). */
  targetLang?: TranslationLanguage;
  disabled?: boolean;
  multiline?: boolean;
  rows?: number;
  copyLabel: string;
  translateLabel: string;
  retranslateLabel: string;
  sourceChangedLabel: string;
  translationErrorLabel: string;
  sourceErrorMessage?: string;
  sourceReadOnlyValue?: string;
}

function toInputValue(value: unknown): string {
  return typeof value === "string" ? value : "";
}

const LANG_BADGE: Record<TranslationLanguage, string> = { en: "EN", fr: "FR", es: "ES" };

export const TranslatableField = <TFieldValues extends FieldValues>({
  sourceName,
  targetName,
  sourceLabel,
  targetLabel,
  sourceId,
  targetId,
  sourceBadgeLabel,
  targetBadgeLabel,
  sourceLang = "en",
  targetLang = "fr",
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
}: TranslatableFieldProps<TFieldValues>) => {
  const resolvedSourceBadge = sourceBadgeLabel ?? LANG_BADGE[sourceLang];
  const resolvedTargetBadge = targetBadgeLabel ?? LANG_BADGE[targetLang];
  const locale = useLocale();
  const form = useFormContext<TFieldValues>();
  const { translate, isTranslating } = useAiTranslation();
  const [translatedSourceSnapshot, setTranslatedSourceSnapshot] = useState<string | null>(null);
  const [translationError, setTranslationError] = useState<string | null>(null);

  const [sourceValue, targetValue] = useWatch({
    control: form.control,
    name: [sourceName, targetName] as [Path<TFieldValues>, Path<TFieldValues>],
  });

  const sourceText = sourceReadOnlyValue ?? toInputValue(sourceValue);
  const targetText = toInputValue(targetValue);
  const trimmedSource = sourceText.trim();
  const trimmedTarget = targetText.trim();

  useEffect(() => {
    if (!translationError) return;
    const timeout = setTimeout(() => setTranslationError(null), 3000);
    return () => clearTimeout(timeout);
  }, [translationError]);

  const hasSourceChangedSinceSync = useMemo(() => {
    if (!translatedSourceSnapshot) return false;
    if (!trimmedTarget) return false;
    return trimmedSource !== translatedSourceSnapshot;
  }, [translatedSourceSnapshot, trimmedSource, trimmedTarget]);

  const canCopy = !disabled && trimmedSource.length > 0;
  const canTranslateDefault = !disabled && trimmedSource.length > 0;
  // Reverse translation: when the UI is in the target locale, source is empty, target has text
  const canTranslateReverse =
    sourceReadOnlyValue == null &&
    !disabled &&
    locale.startsWith(targetLang) &&
    !trimmedSource &&
    trimmedTarget.length > 0;
  const canTranslate = canTranslateDefault || canTranslateReverse;

  const applyTranslation = async () => {
    if (!canTranslate || isTranslating) return;

    const reverseDirection = canTranslateReverse && !canTranslateDefault;
    const textToTranslate = reverseDirection ? trimmedTarget : trimmedSource;
    const from: TranslationLanguage = reverseDirection ? targetLang : sourceLang;
    const to: TranslationLanguage = reverseDirection ? sourceLang : targetLang;

    try {
      const translatedText = await translate({ text: textToTranslate, from, to });
      if (reverseDirection) {
        form.setValue(sourceName, translatedText as TFieldValues[Path<TFieldValues>], { shouldDirty: true });
        return;
      }

      form.setValue(targetName, translatedText as TFieldValues[Path<TFieldValues>], { shouldDirty: true });
      setTranslatedSourceSnapshot(trimmedSource);
      setTranslationError(null);
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setTranslationError(translationErrorLabel);
    }
  };

  const handleCopy = () => {
    if (!canCopy) return;
    form.setValue(targetName, sourceText as TFieldValues[Path<TFieldValues>], { shouldDirty: true });
    setTranslatedSourceSnapshot(trimmedSource);
    setTranslationError(null);
  };

  const inputClassName =
    "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-700/20 disabled:cursor-not-allowed disabled:opacity-70 dark:border-gray-600 dark:bg-gray-950 dark:text-gray-100 dark:focus:border-teal-400 dark:focus:ring-teal-400/30";

  return (
    <div className="space-y-3">
      <div>
        <div className="mb-1 flex items-center gap-2">
          <span className="inline-flex h-5 items-center rounded-full bg-slate-100 px-2 text-[11px] font-medium uppercase tracking-wide text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            {resolvedSourceBadge}
          </span>
          <label htmlFor={sourceId} className="text-sm font-medium text-gray-700 dark:text-gray-200">
            {sourceLabel}
          </label>
        </div>

        {sourceReadOnlyValue == null ? (
          multiline ? (
            <textarea
              id={sourceId}
              rows={rows}
              disabled={disabled}
              className={inputClassName}
              {...form.register(sourceName)}
            />
          ) : (
            <input id={sourceId} disabled={disabled} className={inputClassName} {...form.register(sourceName)} />
          )
        ) : (
          <p
            id={sourceId}
            className="min-h-10 rounded-lg border border-gray-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 dark:border-gray-700 dark:bg-slate-900 dark:text-slate-200"
          >
            {trimmedSource || "—"}
          </p>
        )}

        {sourceErrorMessage ? (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400" role="alert">
            {sourceErrorMessage}
          </p>
        ) : null}
      </div>

      <div>
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <span className="inline-flex h-5 items-center rounded-full bg-slate-100 px-2 text-[11px] font-medium uppercase tracking-wide text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            {resolvedTargetBadge}
          </span>
          <label htmlFor={targetId} className="text-sm font-medium text-slate-500 dark:text-slate-300">
            {targetLabel}
          </label>
          <button
            type="button"
            disabled={!canTranslate || isTranslating}
            onClick={applyTranslation}
            className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-600 disabled:cursor-not-allowed disabled:opacity-60 dark:text-teal-400 dark:hover:text-teal-300"
          >
            {isTranslating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />
            ) : (
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
            )}
            {hasSourceChangedSinceSync ? retranslateLabel : translateLabel}
          </button>
          <button
            type="button"
            disabled={!canCopy}
            onClick={handleCopy}
            className="inline-flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-gray-800 disabled:cursor-not-allowed disabled:opacity-60 dark:text-gray-300 dark:hover:text-gray-100"
          >
            {copyLabel}
          </button>
        </div>

        {multiline ? (
          <textarea
            id={targetId}
            rows={rows}
            disabled={disabled}
            className={inputClassName}
            {...form.register(targetName)}
          />
        ) : (
          <input id={targetId} disabled={disabled} className={inputClassName} {...form.register(targetName)} />
        )}

        {hasSourceChangedSinceSync ? (
          <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">{sourceChangedLabel}</p>
        ) : null}
        {translationError ? (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">{translationError}</p>
        ) : null}
      </div>
    </div>
  );
};
