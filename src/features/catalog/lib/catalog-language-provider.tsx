"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

// ── Types ────────────────────────────────────────────

export type CatalogLanguage = "en" | "fr" | "es";

export const ALL_LANGUAGES: CatalogLanguage[] = ["en", "fr", "es"];
const DEFAULT_ENABLED: CatalogLanguage[] = ["en", "fr"];
const DEFAULT_ACTIVE: CatalogLanguage[] = ["en", "fr"];
const ENABLED_KEY = "catalog-enabled-languages";
const ACTIVE_KEY = "catalog-languages";

interface CatalogLanguageContextValue {
  /** Languages the admin has turned on for catalog translation (shop-level setting). */
  enabledLanguages: CatalogLanguage[];
  /** Languages currently toggled visible in the toolbar (subset of enabledLanguages). */
  activeLanguages: CatalogLanguage[];
  isActive: (lang: CatalogLanguage) => boolean;
  isEnabled: (lang: CatalogLanguage) => boolean;
  /** Toggle visibility in the toolbar (user-level, per-session). */
  toggle: (lang: CatalogLanguage) => void;
  /** Enable or disable a language at the admin/shop level. */
  setEnabled: (lang: CatalogLanguage, enabled: boolean) => void;
}

// ── Context ──────────────────────────────────────────

const CatalogLanguageContext = createContext<CatalogLanguageContextValue | null>(null);

// ── Helpers ──────────────────────────────────────────

function readStored(key: string, defaults: CatalogLanguage[]): CatalogLanguage[] {
  if (typeof window === "undefined") return defaults;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return defaults;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return defaults;
    const valid = parsed.filter((l): l is CatalogLanguage =>
      ALL_LANGUAGES.includes(l as CatalogLanguage)
    );
    return valid.length > 0 ? valid : defaults;
  } catch {
    return defaults;
  }
}

function writeStored(key: string, value: CatalogLanguage[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
}

// ── Provider ─────────────────────────────────────────

interface CatalogLanguageProviderProps {
  children: React.ReactNode;
}

export const CatalogLanguageProvider = ({ children }: CatalogLanguageProviderProps) => {
  const [enabledLanguages, setEnabledLanguages] = useState<CatalogLanguage[]>(DEFAULT_ENABLED);
  const [activeLanguages, setActiveLanguages] = useState<CatalogLanguage[]>(DEFAULT_ACTIVE);

  useEffect(() => {
    const enabled = readStored(ENABLED_KEY, DEFAULT_ENABLED);
    const active = readStored(ACTIVE_KEY, enabled).filter((l) => enabled.includes(l));
    setEnabledLanguages(enabled);
    setActiveLanguages(active.length > 0 ? active : enabled.slice(0, 1));
  }, []);

  useEffect(() => {
    writeStored(ACTIVE_KEY, activeLanguages);
  }, [activeLanguages]);

  useEffect(() => {
    writeStored(ENABLED_KEY, enabledLanguages);
  }, [enabledLanguages]);

  const toggle = useCallback((lang: CatalogLanguage) => {
    setActiveLanguages((prev) => {
      const next = prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang];
      return next.length > 0 ? next : prev;
    });
  }, []);

  const setEnabled = useCallback((lang: CatalogLanguage, enabled: boolean) => {
    setEnabledLanguages((prev) => {
      const next = enabled
        ? prev.includes(lang) ? prev : [...prev, lang]
        : prev.filter((l) => l !== lang);
      // English is always required as the source language
      if (!next.includes("en")) return prev;
      return next;
    });
    if (!enabled) {
      // Also remove from active if it was visible
      setActiveLanguages((prev) => {
        const next = prev.filter((l) => l !== lang);
        return next.length > 0 ? next : prev;
      });
    }
  }, []);

  const isActive = useCallback(
    (lang: CatalogLanguage) => activeLanguages.includes(lang),
    [activeLanguages]
  );

  const isEnabled = useCallback(
    (lang: CatalogLanguage) => enabledLanguages.includes(lang),
    [enabledLanguages]
  );

  const value = useMemo<CatalogLanguageContextValue>(
    () => ({ enabledLanguages, activeLanguages, isActive, isEnabled, toggle, setEnabled }),
    [enabledLanguages, activeLanguages, isActive, isEnabled, toggle, setEnabled]
  );

  return (
    <CatalogLanguageContext.Provider value={value}>{children}</CatalogLanguageContext.Provider>
  );
};

// ── Hook ─────────────────────────────────────────────

export const useCatalogLanguages = (): CatalogLanguageContextValue => {
  const ctx = useContext(CatalogLanguageContext);
  if (!ctx) {
    return {
      enabledLanguages: DEFAULT_ENABLED,
      activeLanguages: DEFAULT_ACTIVE,
      isActive: (lang) => DEFAULT_ACTIVE.includes(lang),
      isEnabled: (lang) => DEFAULT_ENABLED.includes(lang),
      toggle: () => {},
      setEnabled: () => {},
    };
  }
  return ctx;
};
