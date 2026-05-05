"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";

import { cn } from "@/shared/lib/cn";

export type ThirdPartyPaymentMethodValue =
  | "insurance"
  | "warranty"
  | "extended-service-contract"
  | "fleet-account"
  | "manufacturer-warranty";

export interface ThirdPartyPaymentMethodOption {
  value: ThirdPartyPaymentMethodValue;
  label: string;
}

export const THIRD_PARTY_PAYMENT_METHOD_OPTIONS: ThirdPartyPaymentMethodOption[] = [
  { value: "insurance", label: "Insurance" },
  { value: "warranty", label: "Warranty" },
  { value: "extended-service-contract", label: "Extended Service Contract" },
  { value: "fleet-account", label: "Fleet Account" },
  { value: "manufacturer-warranty", label: "Manufacturer Warranty" },
];

interface ThirdPartyPaymentMethodSelectProps {
  value: ThirdPartyPaymentMethodValue | null;
  onChange: (value: ThirdPartyPaymentMethodValue) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  id?: string;
  placeholder?: string;
}

const LIST_GAP = 6;

export function ThirdPartyPaymentMethodSelect({
  value,
  onChange,
  open,
  onOpenChange,
  id,
  placeholder = "Select Method",
}: ThirdPartyPaymentMethodSelectProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const [mounted, setMounted] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0, width: 0 });

  const selected = value ? (THIRD_PARTY_PAYMENT_METHOD_OPTIONS.find((o) => o.value === value) ?? null) : null;

  useEffect(() => { setMounted(true); }, []);

  const updatePosition = useCallback(() => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPosition({ top: rect.bottom + LIST_GAP, left: rect.left, width: rect.width });
  }, []);

  useLayoutEffect(() => { if (open) updatePosition(); }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    const handle = () => updatePosition();
    window.addEventListener("scroll", handle, true);
    window.addEventListener("resize", handle);
    return () => {
      window.removeEventListener("scroll", handle, true);
      window.removeEventListener("resize", handle);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    function onMouseDown(e: MouseEvent) {
      const t = e.target as Node;
      if (!triggerRef.current?.contains(t) && !listRef.current?.contains(t)) onOpenChange(false);
    }
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") onOpenChange(false); }
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onOpenChange]);

  const handleTriggerKey = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onOpenChange(true);
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        id={id}
        onClick={() => onOpenChange(!open)}
        onKeyDown={handleTriggerKey}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          "flex h-10 w-full items-center gap-2 rounded-lg border bg-slate-50 px-3 text-sm font-medium text-slate-900 shadow-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20 dark:bg-zinc-800 dark:text-zinc-50",
          open ? "border-teal-700" : "border-slate-200 dark:border-zinc-700",
        )}
      >
        {selected ? (
          <span className="flex-1 text-left">{selected.label}</span>
        ) : (
          <span className="flex-1 text-left text-slate-400 dark:text-zinc-500">{placeholder}</span>
        )}
        <ChevronDown
          size={18}
          strokeWidth={1.5}
          className={cn("text-slate-500 transition-transform dark:text-zinc-400", open && "rotate-180")}
        />
      </button>

      {mounted && open
        ? createPortal(
            <ul
              ref={listRef}
              role="listbox"
              aria-activedescendant={value ? `tp-method-option-${value}` : undefined}
              style={{ position: "fixed", top: position.top, left: position.left, width: position.width }}
              className="z-[9999] divide-y divide-slate-100 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg dark:divide-zinc-800 dark:border-zinc-700 dark:bg-zinc-900"
            >
              {THIRD_PARTY_PAYMENT_METHOD_OPTIONS.map((option) => {
                const isSelected = option.value === value;
                return (
                  <li key={option.value}>
                    <button
                      type="button"
                      role="option"
                      id={`tp-method-option-${option.value}`}
                      aria-selected={isSelected}
                      onClick={() => { onChange(option.value); onOpenChange(false); }}
                      className={cn(
                        "flex h-10 w-full items-center px-3 text-left text-sm font-medium text-slate-900 transition hover:bg-slate-50 dark:text-zinc-50 dark:hover:bg-zinc-800",
                        isSelected && "bg-teal-50 dark:bg-teal-900/20",
                      )}
                    >
                      {option.label}
                    </button>
                  </li>
                );
              })}
            </ul>,
            document.body,
          )
        : null}
    </>
  );
}
