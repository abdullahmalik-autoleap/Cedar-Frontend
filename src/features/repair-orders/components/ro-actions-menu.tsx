"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, CreditCard } from "lucide-react";

import { cn } from "@/shared/lib/cn";
import { resolveButtonAppearance } from "@/shared/lib/button-appearance";
import { useButtonStyle } from "@/shared/hooks/use-button-style";

interface RoActionsMenuProps {
  onAddPayment: () => void;
  labels: {
    actionsLabel: string;
    addPaymentLabel: string;
  };
}

export function RoActionsMenu({ onAddPayment, labels }: RoActionsMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const { buttonStyle } = useButtonStyle();
  const { variantClass, focusClass, use3dFilled } = resolveButtonAppearance("primary", buttonStyle);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        close();
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        close();
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open, close]);

  return (
    <div ref={containerRef} className="relative inline-block shrink-0">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "inline-flex items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-all duration-120 ease-out",
          "h-9",
          variantClass,
          focusClass,
          !use3dFilled && "active:scale-[0.98]",
        )}
      >
        {labels.actionsLabel}
        <ChevronDown
          className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")}
          strokeWidth={2.5}
          aria-hidden
        />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-1.5 min-w-[190px] overflow-hidden rounded-lg border border-stone-200 bg-white py-1 shadow-xl dark:border-zinc-700 dark:bg-zinc-900"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              close();
              onAddPayment();
            }}
            className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm text-stone-700 transition-colors hover:bg-stone-50 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center text-stone-500 dark:text-zinc-400">
              <CreditCard className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            </span>
            <span className="flex-1">{labels.addPaymentLabel}</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
