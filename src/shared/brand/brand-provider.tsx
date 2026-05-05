"use client"; // Client: owns brand context state, persists override to localStorage, syncs `data-brand` to <html>

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

import {
  BRAND_IDS,
  DEFAULT_BRAND_ID,
  isBrandId,
  type BrandId,
} from "./brands";

// ── Types ────────────────────────────────────────────

interface BrandContextValue {
  /** The brand currently applied to `<html data-brand="...">` */
  brand: BrandId;
  /** Persistent user override (null when only the flag/default is in effect) */
  override: BrandId | null;
  /** Brand value resolved from PostHog flag (null until flags load) */
  flagBrand: BrandId | null;
  /** Set the manual override and persist to localStorage */
  setOverride: (brand: BrandId) => void;
  /** Clear the manual override; resolution falls back to flag → default */
  clearOverride: () => void;
  /** Internal: called by the flag bridge to publish the flag's brand */
  setFlagBrand: (brand: BrandId | null) => void;
  brands: readonly BrandId[];
}

interface BrandProviderProps {
  children: React.ReactNode;
  defaultBrand?: BrandId;
  storageKey?: string;
}

// ── Context ──────────────────────────────────────────

const BrandContext = createContext<BrandContextValue | undefined>(undefined);

/** Same-tab notification — `storage` does not fire for the window that called `setItem`. */
const OVERRIDE_SYNC_EVENT = "autoleap:brand-override-sync";

function readStorageItem(storageKey: string): string | null {
  try {
    return localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

function writeStorageItem(storageKey: string, value: string): void {
  try {
    localStorage.setItem(storageKey, value);
  } catch {
    return;
  }
}

function removeStorageItem(storageKey: string): void {
  try {
    localStorage.removeItem(storageKey);
  } catch {
    return;
  }
}

function readBrandOverride(storageKey: string): BrandId | null {
  const stored = readStorageItem(storageKey);
  if (stored && isBrandId(stored)) return stored;
  return null;
}

// ── Provider ─────────────────────────────────────────

export function BrandProvider({
  children,
  defaultBrand = DEFAULT_BRAND_ID,
  storageKey = "brand-override",
}: BrandProviderProps) {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      const onStorage = (e: StorageEvent) => {
        if (e.key === storageKey || e.key === null) onStoreChange();
      };
      const onLocal = () => onStoreChange();
      window.addEventListener("storage", onStorage);
      window.addEventListener(OVERRIDE_SYNC_EVENT, onLocal);
      return () => {
        window.removeEventListener("storage", onStorage);
        window.removeEventListener(OVERRIDE_SYNC_EVENT, onLocal);
      };
    },
    [storageKey],
  );

  const getSnapshot = useCallback(() => readBrandOverride(storageKey), [storageKey]);

  /**
   * SSR + first hydrated client paint must match: no localStorage override yet.
   * After hydration, `getSnapshot` runs and picks up `brand-override` (and stays
   * in sync via `subscribe`). This avoids BrandLogo / shell hydration mismatches.
   */
  const getServerSnapshot = useCallback((): BrandId | null => null, []);

  const override = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const [flagBrand, setFlagBrandState] = useState<BrandId | null>(null);

  const resolved: BrandId = override ?? flagBrand ?? defaultBrand;

  useEffect(() => {
    document.documentElement.setAttribute("data-brand", resolved);
  }, [resolved]);

  const setOverride = useCallback(
    (next: BrandId) => {
      writeStorageItem(storageKey, next);
      window.dispatchEvent(new Event(OVERRIDE_SYNC_EVENT));
    },
    [storageKey],
  );

  const clearOverride = useCallback(() => {
    removeStorageItem(storageKey);
    window.dispatchEvent(new Event(OVERRIDE_SYNC_EVENT));
  }, [storageKey]);

  const setFlagBrand = useCallback((next: BrandId | null) => {
    setFlagBrandState(next);
  }, []);

  const value = useMemo<BrandContextValue>(
    () => ({
      brand: resolved,
      override,
      flagBrand,
      setOverride,
      clearOverride,
      setFlagBrand,
      brands: BRAND_IDS,
    }),
    [resolved, override, flagBrand, setOverride, clearOverride, setFlagBrand],
  );

  return (
    <BrandContext.Provider value={value}>{children}</BrandContext.Provider>
  );
}

// ── Hook ─────────────────────────────────────────────

export function useBrandContext(): BrandContextValue {
  const ctx = useContext(BrandContext);
  if (!ctx) {
    return {
      brand: DEFAULT_BRAND_ID,
      override: null,
      flagBrand: null,
      setOverride: () => {},
      clearOverride: () => {},
      setFlagBrand: () => {},
      brands: BRAND_IDS,
    };
  }
  return ctx;
}
