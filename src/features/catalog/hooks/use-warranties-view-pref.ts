"use client";

import { useCallback, useEffect, useState } from "react";

import type { WarrantiesView } from "@/features/catalog/components/warranties-filters-bar";

const STORAGE_KEY = "catalog.warranties.view";

function readStored(): WarrantiesView {
  if (typeof window === "undefined") return "list";
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === "grid") return "grid";
    if (raw === "list") return "list";
  } catch {
    // localStorage may be unavailable (private mode, etc.).
  }
  return "list";
}

/**
 * Persists the warranties list/grid view preference to localStorage so it
 * survives navigation. SSR-safe: defaults to "list" until mounted, then
 * hydrates from storage.
 */
export function useWarrantiesViewPref(): [WarrantiesView, (next: WarrantiesView) => void] {
  const [view, setView] = useState<WarrantiesView>("list");

  useEffect(() => {
    setView(readStored());
  }, []);

  const update = useCallback((next: WarrantiesView) => {
    setView(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Silent — preference is best-effort.
    }
  }, []);

  return [view, update];
}
