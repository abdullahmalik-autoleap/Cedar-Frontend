"use client";

import { useEffect } from "react";
import { Check, Globe, Languages } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { ALL_LANGUAGES, type CatalogLanguage, useCatalogLanguages } from "@/features/catalog/lib/catalog-language-provider";
import { CatalogLanguageProvider } from "@/features/catalog/lib/catalog-language-provider";

// ── Types ────────────────────────────────────────────

interface LanguageRowProps {
  lang: CatalogLanguage;
  label: string;
  description: string;
  isRequired: boolean;
  enabled: boolean;
  onToggle: () => void;
}

// ── Sub-components ───────────────────────────────────

function LanguageRow({ lang, label, description, isRequired, enabled, onToggle }: LanguageRowProps) {
  const LANG_FLAG: Record<CatalogLanguage, string> = { en: "🇺🇸", fr: "🇫🇷", es: "🇲🇽" };

  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="flex items-center gap-3">
        <span className="text-2xl" role="img" aria-hidden>
          {LANG_FLAG[lang]}
        </span>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{label}</span>
            <span className="inline-flex h-5 items-center rounded-full bg-slate-100 px-2 text-[10px] font-semibold uppercase tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {lang.toUpperCase()}
            </span>
            {isRequired && (
              <span className="inline-flex h-5 items-center rounded-full bg-teal-50 px-2 text-[10px] font-semibold uppercase tracking-wide text-teal-700 dark:bg-teal-900/40 dark:text-teal-300">
                Required
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{description}</p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        disabled={isRequired}
        onClick={onToggle}
        className={[
          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          enabled ? "bg-teal-600" : "bg-slate-200 dark:bg-slate-700",
        ].join(" ")}
      >
        <span
          className={[
            "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition-transform",
            enabled ? "translate-x-5" : "translate-x-0",
          ].join(" ")}
        />
      </button>
    </div>
  );
}

// ── Inner screen (needs provider in scope) ───────────

function CatalogLanguagesScreenInner() {
  const t = useTranslations("catalogLanguages");
  const { enabledLanguages, setEnabled } = useCatalogLanguages();

  const LANG_META: Record<CatalogLanguage, { labelKey: "langEn" | "langFr" | "langEs"; descKey: "langEnDesc" | "langFrDesc" | "langEsDesc"; required: boolean }> = {
    en: { labelKey: "langEn", descKey: "langEnDesc", required: true },
    fr: { labelKey: "langFr", descKey: "langFrDesc", required: false },
    es: { labelKey: "langEs", descKey: "langEsDesc", required: false },
  };

  function handleToggle(lang: CatalogLanguage) {
    const willEnable = !enabledLanguages.includes(lang);
    setEnabled(lang, willEnable);
    toast.success(t("savedToast"));
  }

  return (
    <div className="space-y-6">
      <header>
        <div className="flex items-center gap-2">
          <Languages className="h-5 w-5 text-teal-700 dark:text-teal-400" strokeWidth={1.5} />
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">{t("title")}</h1>
        </div>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t("subtitle")}</p>
      </header>

      <div className="space-y-3">
        {ALL_LANGUAGES.map((lang) => {
          const meta = LANG_META[lang];
          return (
            <LanguageRow
              key={lang}
              lang={lang}
              label={t(meta.labelKey)}
              description={t(meta.descKey)}
              isRequired={meta.required}
              enabled={enabledLanguages.includes(lang)}
              onToggle={() => handleToggle(lang)}
            />
          );
        })}
      </div>

      <div className="rounded-xl border border-teal-100 bg-teal-50 p-4 dark:border-teal-900/50 dark:bg-teal-950/30">
        <div className="flex gap-3">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400" strokeWidth={2} />
          <div className="space-y-1 text-xs text-teal-800 dark:text-teal-300">
            <p className="font-semibold">How this works</p>
            <ul className="space-y-0.5 text-teal-700 dark:text-teal-400">
              <li>Enabled languages appear as toggle pills in the catalog toolbar.</li>
              <li>Translation fields in create/edit forms only show for enabled languages.</li>
              <li>Changes take effect immediately and are saved to this browser.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Exported screen (wraps its own provider) ─────────

export const CatalogLanguagesScreen = () => (
  <CatalogLanguageProvider>
    <CatalogLanguagesScreenInner />
  </CatalogLanguageProvider>
);
