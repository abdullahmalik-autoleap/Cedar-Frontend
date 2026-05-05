"use client"; // Client: timer-based grace period for autosave visibility

import { LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";

// ── Types ────────────────────────────────────────────

interface RepairOrderAutosaveToastProps {
  isSaving: boolean;
  label: string;
}

// Keep the toast visible for a brief moment after saves complete
// to avoid flicker on very fast round-trips.
const MIN_VISIBLE_MS = 400;

// ── Component ────────────────────────────────────────

export const RepairOrderAutosaveToast = ({ isSaving, label }: RepairOrderAutosaveToastProps) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isSaving) {
      setVisible(true);
      return;
    }
    const timeout = window.setTimeout(() => setVisible(false), MIN_VISIBLE_MS);
    return () => window.clearTimeout(timeout);
  }, [isSaving]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full border border-slate-200 bg-white/95 px-3 py-1.5 text-xs font-medium text-slate-700 shadow-md backdrop-blur dark:border-[#243044] dark:bg-[#111827]/95 dark:text-slate-200"
    >
      <LoaderCircle className="h-3.5 w-3.5 animate-spin text-teal-700 dark:text-teal-400" strokeWidth={1.5} />
      <span>{label}</span>
    </div>
  );
};
