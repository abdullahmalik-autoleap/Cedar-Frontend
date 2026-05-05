"use client";

/**
 * ReturnStatusDropdown — status cell + forward transitions (Shipped / Delivered / Refunded).
 * Menu is portalled to document.body to escape the table overflow container.
 */

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, ExternalLink } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";

import type { ReturnStatusTransition } from "@/features/inventory/types";

import { useMenuPlacement } from "../hooks/use-menu-placement";

// ── Types ────────────────────────────────────────────

interface ReturnStatusDropdownProps {
  value: string;
  onShippedOrDelivered?: (next: "shipped" | "delivered") => void;
  /** When set, choosing Refunded opens the refund dialog instead of mutating immediately. */
  onRefundedClick?: () => void;
  onOpenRefundDetail?: () => void;
  disabled?: boolean;
}

// ── Lookup tables ────────────────────────────────────

const DOT_CLASS: Record<string, string> = {
  shipped: "bg-amber-400",
  delivered: "bg-teal-500",
  refunded: "bg-green-500",
  markedForReturn: "bg-slate-400",
};

const LABEL_KEY: Record<string, string> = {
  shipped: "retStatusShipped",
  delivered: "retStatusDelivered",
  refunded: "retStatusRefunded",
  markedForReturn: "retStatusMarkedForReturn",
};

const FALLBACK_LABEL_KEY = "retStatusMarkedForReturn";

const OPTIONS: ReturnStatusTransition[] = ["shipped", "delivered", "refunded"];

// ── Component ────────────────────────────────────────

export const ReturnStatusDropdown = ({
  value,
  onShippedOrDelivered,
  onRefundedClick,
  onOpenRefundDetail,
  disabled,
}: ReturnStatusDropdownProps) => {
  const t = useTranslations("inventory");
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const coords = useMenuPlacement(triggerRef, open, {
    estimatedHeight: OPTIONS.length * 29 + 8,
    onDismiss: () => setOpen(false),
  });

  const effective = value || "markedForReturn";
  const dotClass = DOT_CLASS[effective] ?? "bg-slate-300";
  const label = t(LABEL_KEY[effective] ?? FALLBACK_LABEL_KEY);
  const canInteract =
    !disabled && (!!onShippedOrDelivered || !!onRefundedClick);

  useEffect(() => {
    if (!open) return;
    const handleDocClick = (event: MouseEvent) => {
      const { target } = event;
      if (!(target instanceof Node)) return;
      if (triggerRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleDocClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleDocClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  function handleOptionClick(opt: ReturnStatusTransition) {
    setOpen(false);
    if (opt === "refunded") {
      if (onRefundedClick) {
        onRefundedClick();
        return;
      }
    }
    if (opt === "shipped" || opt === "delivered") {
      onShippedOrDelivered?.(opt);
    }
  }

  return (
    <>
      <button
        type="button"
        ref={triggerRef}
        disabled={!canInteract}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-md border px-1.5 py-0.5 text-xs font-medium transition-colors",
          "text-slate-700 dark:text-slate-200",
          canInteract
            ? open
              ? "cursor-pointer border-slate-300 bg-slate-50 dark:border-[#243044] dark:bg-[#1A2234]"
              : "cursor-pointer border-transparent hover:border-slate-300 hover:bg-slate-50 dark:hover:border-[#243044] dark:hover:bg-[#1A2234]"
            : "cursor-default border-transparent"
        )}
      >
        <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", dotClass)} />
        <span className="whitespace-nowrap">{label}</span>
        {canInteract ? (
          <ChevronDown
            className={cn(
              "h-3 w-3 shrink-0 text-slate-400 transition-transform",
              open && "rotate-180"
            )}
            strokeWidth={1.5}
          />
        ) : null}
      </button>

      {open && coords
        ? createPortal(
            <div
              ref={menuRef}
              role="listbox"
              style={{
                position: "fixed",
                top: coords.top,
                left: coords.left,
                minWidth: coords.width,
                transform: coords.placement === "above" ? "translateY(-100%)" : undefined,
              }}
              className="z-[9999] rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-[#243044] dark:bg-[#111827]"
            >
              {OPTIONS.map((opt) => {
                const isCurrent = opt === effective;
                const showLink = opt === "refunded" && effective === "refunded";
                return (
                  <div
                    key={opt}
                    role="option"
                    aria-selected={isCurrent}
                    className={cn(
                      "flex items-center gap-2 px-3 py-1.5 text-xs transition-colors",
                      "hover:bg-teal-50 dark:hover:bg-teal-900/20",
                      isCurrent && "bg-teal-50/60 dark:bg-teal-900/10"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => handleOptionClick(opt)}
                      className="flex flex-1 cursor-pointer items-center gap-2 text-left text-slate-700 dark:text-slate-300"
                    >
                      <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", DOT_CLASS[opt])} />
                      <span>{t(LABEL_KEY[opt] ?? FALLBACK_LABEL_KEY)}</span>
                    </button>
                    {showLink ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!onOpenRefundDetail) return;
                          setOpen(false);
                          onOpenRefundDetail();
                        }}
                        aria-label={t("openRefundDetailAria")}
                        className={cn(
                          "ml-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-slate-400 transition-colors",
                          onOpenRefundDetail
                            ? "cursor-pointer hover:bg-slate-100 hover:text-teal-700 dark:hover:bg-[#1A2234]"
                            : "cursor-default opacity-70"
                        )}
                      >
                        <ExternalLink className="h-3 w-3" strokeWidth={1.5} />
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </div>,
            document.body
          )
        : null}
    </>
  );
};
