"use client"; // Client: uses portal, state, and event handlers

import { X } from "lucide-react";
import type { ReactNode } from "react";
import { useCallback, useEffect, useRef } from "react";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

// ── Types ────────────────────────────────────────────

interface AppBottomSheetProps {
  open: boolean;
  onDismiss: () => void;
  title: string;
  children: ReactNode;
}

// ── Component ────────────────────────────────────────

export const AppBottomSheet = ({
  open,
  onDismiss,
  title,
  children,
}: AppBottomSheetProps) => {
  const sheetRef = useRef<HTMLDivElement>(null);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onDismiss();
    },
    [onDismiss],
  );

  useEffect(() => {
    if (!open) return;
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, handleKeyDown]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      <div
        className="absolute inset-0 bg-black/40 transition-opacity"
        onClick={onDismiss}
      />
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative flex max-h-[70vh] flex-col rounded-t-xl bg-white shadow-xl"
      >
        {/* Handle bar */}
        <div className="flex justify-center pt-2 pb-0">
          <div className="h-1 w-10 rounded-full bg-slate-400" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 pt-2 pb-3">
          <h2 className={cn(textStyle.h4, "text-slate-900")}>{title}</h2>
          <button
            type="button"
            onClick={onDismiss}
            className="rounded-full p-1.5 transition-colors hover:bg-slate-100"
            aria-label="Close"
          >
            <X className="h-5 w-5 text-slate-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4 pb-6">
          {children}
        </div>
      </div>
    </div>
  );
};
