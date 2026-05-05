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

export const THIRD_PARTY_VENDOR_OPTIONS = [
  "Geico",
  "State Farm",
  "Allstate",
  "Progressive",
  "USAA",
  "Nationwide",
  "Travelers",
  "Liberty Mutual",
] as const;

interface ThirdPartyVendorSelectProps {
  value: string | null;
  onChange: (value: string) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  id?: string;
  placeholder?: string;
}

const LIST_GAP = 6;

export function ThirdPartyVendorSelect({
  value,
  onChange,
  open,
  onOpenChange,
  id,
  placeholder = "Select Vendor",
}: ThirdPartyVendorSelectProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const [mounted, setMounted] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0, width: 0 });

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
        {value ? (
          <span className="flex-1 text-left">{value}</span>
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
              style={{ position: "fixed", top: position.top, left: position.left, width: position.width }}
              className="z-[9999] max-h-60 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg dark:divide-zinc-800 dark:border-zinc-700 dark:bg-zinc-900"
            >
              {THIRD_PARTY_VENDOR_OPTIONS.map((vendor) => {
                const isSelected = vendor === value;
                return (
                  <li key={vendor}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => { onChange(vendor); onOpenChange(false); }}
                      className={cn(
                        "flex h-10 w-full items-center px-3 text-left text-sm font-medium text-slate-900 transition hover:bg-slate-50 dark:text-zinc-50 dark:hover:bg-zinc-800",
                        isSelected && "bg-teal-50 dark:bg-teal-900/20",
                      )}
                    >
                      {vendor}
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
