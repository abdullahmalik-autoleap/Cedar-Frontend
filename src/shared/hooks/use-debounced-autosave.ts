"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type AutosaveStatus = "idle" | "saving" | "saved" | "error";

interface UseDebouncedAutosaveOptions<T> {
  value: T;
  save: (payload: T) => Promise<unknown>;
  /** Idle time after the last change before saving. Default ~1.4s batches quick edits (e.g. stepping a number). */
  debounceMs?: number;
  /** Skips scheduling saves and does not treat the first snapshot as baseline until false. */
  isPaused?: boolean;
  serialize?: (v: T) => string;
  /** Called once after each successful persist (e.g. toast). */
  onSaved?: () => void;
}

/**
 * Debounced persist: first snapshot establishes baseline without calling `save`;
 * later changes schedule `save` after `debounceMs` of stability. Uses JSON equality
 * of serialized payloads to skip redundant requests.
 *
 * Returns `flush()` to immediately persist pending changes (e.g. before navigation).
 *
 * Pair with {@link EntityManagementFlyout} for entity edit flows that should not rely
 * on an explicit Save button.
 */
export function useDebouncedAutosave<T>({
  value,
  save,
  debounceMs = 1400,
  isPaused = false,
  serialize = (v) => JSON.stringify(v),
  onSaved,
}: UseDebouncedAutosaveOptions<T>) {
  const saveRef = useRef(save);
  saveRef.current = save;
  const serializeRef = useRef(serialize);
  serializeRef.current = serialize;
  const onSavedRef = useRef(onSaved);
  onSavedRef.current = onSaved;
  const valueRef = useRef(value);
  valueRef.current = value;

  const baselineRef = useRef<string | null>(null);
  const [status, setStatus] = useState<AutosaveStatus>("idle");

  useEffect(() => {
    if (isPaused) {
      return;
    }

    const snapshot = serializeRef.current(value);

    if (baselineRef.current === null) {
      baselineRef.current = snapshot;
      return;
    }

    if (snapshot === baselineRef.current) {
      return;
    }

    const handle = window.setTimeout(() => {
      void (async () => {
        setStatus("saving");
        try {
          await saveRef.current(value);
          baselineRef.current = snapshot;
          onSavedRef.current?.();
          setStatus("saved");
          window.setTimeout(() => {
            setStatus((s) => (s === "saved" ? "idle" : s));
          }, 2200);
        } catch {
          setStatus("error");
          window.setTimeout(() => {
            setStatus((s) => (s === "error" ? "idle" : s));
          }, 3000);
        }
      })();
    }, debounceMs);

    return () => window.clearTimeout(handle);
  }, [value, isPaused, debounceMs]);

  /** Immediately persist if the current value differs from baseline. */
  const flush = useCallback(async () => {
    if (baselineRef.current === null) return;
    const snapshot = serializeRef.current(valueRef.current);
    if (snapshot === baselineRef.current) return;
    try {
      await saveRef.current(valueRef.current);
      baselineRef.current = snapshot;
    } catch {
      // swallow — the caller navigates regardless
    }
  }, []);

  return { autosaveStatus: status, flush };
}
