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

export type PaymentMethodValue =
  | "visa"
  | "mastercard"
  | "amex"
  | "discover"
  | "diners";

export interface PaymentMethodOption {
  value: PaymentMethodValue;
  label: string;
}

export const PAYMENT_METHOD_OPTIONS: PaymentMethodOption[] = [
  { value: "discover", label: "Discover" },
  { value: "diners", label: "Diners Club" },
  { value: "amex", label: "Amex" },
  { value: "visa", label: "Visa" },
  { value: "mastercard", label: "MasterCard" },
];

interface PaymentMethodSelectProps {
  value: PaymentMethodValue | null;
  onChange: (value: PaymentMethodValue) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  id?: string;
  placeholder?: string;
}

const LIST_GAP = 6;

export function PaymentMethodSelect({
  value,
  onChange,
  open,
  onOpenChange,
  id,
  placeholder = "Select Card",
}: PaymentMethodSelectProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const [mounted, setMounted] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0, width: 0 });

  const selected = value
    ? (PAYMENT_METHOD_OPTIONS.find((o) => o.value === value) ?? null)
    : null;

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
    function handleMouseDown(e: MouseEvent) {
      const target = e.target as Node;
      if (!triggerRef.current?.contains(target) && !listRef.current?.contains(target)) {
        onOpenChange(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onOpenChange(false);
    }
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKey);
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
              aria-activedescendant={value ? `payment-method-option-${value}` : undefined}
              style={{ position: "fixed", top: position.top, left: position.left, width: position.width }}
              className="z-[9999] overflow-hidden rounded-lg border border-slate-200 bg-white py-0 shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
            >
              {PAYMENT_METHOD_OPTIONS.map((option) => {
                const isSelected = option.value === value;
                return (
                  <li key={option.value}>
                    <button
                      type="button"
                      role="option"
                      id={`payment-method-option-${option.value}`}
                      aria-selected={isSelected}
                      onClick={() => { onChange(option.value); onOpenChange(false); }}
                      className={cn(
                        "flex h-10 w-full items-center border-b border-slate-100 px-3 text-left text-sm font-medium text-slate-900 transition last:border-b-0 hover:bg-slate-50 dark:border-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-800",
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
