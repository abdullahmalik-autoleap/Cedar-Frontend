"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "reports:pinned";
const EVENT_NAME = "reports:pinned-change";
const MAX_PINNED = 8;

function readPinned(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.slice(0, MAX_PINNED) as string[];
    }
  } catch {
    // SSR or corrupt
  }
  return [];
}

function writePinned(paths: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(paths));
  } catch {
    // storage blocked
  }
  window.dispatchEvent(new CustomEvent<string[]>(EVENT_NAME, { detail: paths }));
}

interface UsePinnedReturn {
  pinned: string[];
  toggle: (path: string) => void;
  isPinned: (path: string) => boolean;
}

export function useReportsPinned(): UsePinnedReturn {
  const [pinned, setPinned] = useState<string[]>([]);

  useEffect(() => {
    setPinned(readPinned());

    function onChange(e: Event) {
      const detail = (e as CustomEvent<string[]>).detail;
      if (Array.isArray(detail)) setPinned(detail);
      else setPinned(readPinned());
    }
    function onStorage(e: StorageEvent) {
      if (e.key === STORAGE_KEY) setPinned(readPinned());
    }

    window.addEventListener(EVENT_NAME, onChange);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(EVENT_NAME, onChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const toggle = useCallback((path: string) => {
    const current = readPinned();
    const exists = current.includes(path);
    const next = exists ? current.filter((p) => p !== path) : [...current, path].slice(0, MAX_PINNED);
    writePinned(next);
  }, []);

  const isPinned = useCallback((path: string) => pinned.includes(path), [pinned]);

  return { pinned, toggle, isPinned };
}
