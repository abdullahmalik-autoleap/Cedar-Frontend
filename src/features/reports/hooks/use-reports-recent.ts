"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "reports:recent";
const EVENT_NAME = "reports:recent-change";
const MAX_RECENT = 5;

/** Paths that should not be tracked as "recently viewed" */
const EXCLUDED_PATHS = new Set(["/reports", "/reports/dashboard"]);

function readRecent(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.slice(0, MAX_RECENT) as string[];
    }
  } catch {
    // SSR or corrupt
  }
  return [];
}

function writeRecent(paths: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(paths));
  } catch {
    // storage blocked
  }
  window.dispatchEvent(new CustomEvent<string[]>(EVENT_NAME, { detail: paths }));
}

interface UseRecentReturn {
  recent: string[];
  track: (path: string) => void;
}

export function useReportsRecent(): UseRecentReturn {
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    setRecent(readRecent());

    function onChange(e: Event) {
      const detail = (e as CustomEvent<string[]>).detail;
      if (Array.isArray(detail)) setRecent(detail);
      else setRecent(readRecent());
    }
    function onStorage(e: StorageEvent) {
      if (e.key === STORAGE_KEY) setRecent(readRecent());
    }

    window.addEventListener(EVENT_NAME, onChange);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(EVENT_NAME, onChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const track = useCallback((path: string) => {
    if (EXCLUDED_PATHS.has(path)) return;
    const current = readRecent();
    const next = [path, ...current.filter((p) => p !== path)].slice(0, MAX_RECENT);
    writeRecent(next);
  }, []);

  return { recent, track };
}
