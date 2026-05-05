"use client";

import { useCallback, useEffect, useState } from "react";

import type { ReportGroup } from "../lib/reports-static-catalog";

export type V3DrawerKey = ReportGroup | "pinned" | null;

const STORAGE_KEY = "reports:v3-drawer";
const EVENT_NAME = "reports:v3-drawer-change";

const VALID_GROUPS = new Set<string>([
  "Overview",
  "Sales & Revenue",
  "Invoicing & Payments",
  "Taxes & Accounting",
  "Inventory",
  "People",
  "Service Quality",
]);

function isValidKey(value: string | null): value is Exclude<V3DrawerKey, null> {
  if (value === null) return false;
  if (value === "pinned") return true;
  return VALID_GROUPS.has(value);
}

function readKey(): V3DrawerKey {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return null;
    if (raw === "__closed__") return null;
    if (isValidKey(raw)) return raw as V3DrawerKey;
  } catch {
    // SSR or storage blocked
  }
  return null;
}

function writeKey(value: V3DrawerKey) {
  try {
    if (value === null) localStorage.setItem(STORAGE_KEY, "__closed__");
    else localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // storage blocked
  }
}

/**
 * Persisted state for the V3 two-pane drawer.
 *
 * - `null`: drawer is closed
 * - `"pinned"`: drawer shows pinned reports
 * - `ReportGroup`: drawer shows that category's reports
 */
export function useReportsV3Drawer(): [V3DrawerKey, (next: V3DrawerKey) => void, boolean] {
  const [hydrated, setHydrated] = useState(false);
  const [key, setKey] = useState<V3DrawerKey>(null);

  useEffect(() => {
    setKey(readKey());
    setHydrated(true);

    function onChange(e: Event) {
      const detail = (e as CustomEvent<V3DrawerKey>).detail;
      setKey(detail ?? null);
    }
    function onStorage(e: StorageEvent) {
      if (e.key === STORAGE_KEY) setKey(readKey());
    }

    window.addEventListener(EVENT_NAME, onChange);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(EVENT_NAME, onChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const update = useCallback((next: V3DrawerKey) => {
    writeKey(next);
    setKey(next);
    window.dispatchEvent(new CustomEvent<V3DrawerKey>(EVENT_NAME, { detail: next }));
  }, []);

  return [key, update, hydrated];
}
