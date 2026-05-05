"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { MoreVertical } from "lucide-react";

import { cn } from "@/shared/lib/cn";

export interface KebabMenuItem {
  id: string;
  label: string;
  icon?: ReactNode;
  /** Renders a divider above this item. */
  separatorAbove?: boolean;
  destructive?: boolean;
  disabled?: boolean;
  onSelect: () => void;
}

export interface KebabMenuProps {
  items: KebabMenuItem[];
  ariaLabel: string;
  /** When true, applies the prominent (border + slight bg) hover-state ring. */
  emphasizeOnHover?: boolean;
  className?: string;
  align?: "start" | "end";
}

/**
 * Three-dot icon button that opens an accessible dropdown menu.
 *
 * Closes on outside click, Escape, item selection, or scroll. Always visible
 * (per a11y / discoverability) — callers control the "more prominent on row
 * hover" border via `emphasizeOnHover`.
 */
export function KebabMenu({
  items,
  ariaLabel,
  emphasizeOnHover,
  className,
  align = "end",
}: KebabMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    function handleClick(event: MouseEvent) {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(event.target as Node)) close();
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
        triggerRef.current?.focus();
      }
    }
    function handleScroll() {
      close();
    }
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    window.addEventListener("scroll", handleScroll, true);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [open, close]);

  return (
    <div ref={containerRef} className={cn("relative inline-block", className)}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={(event) => {
          event.stopPropagation();
          setOpen((o) => !o);
        }}
        className={cn(
          "inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors",
          "hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-navy-700 dark:hover:text-slate-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/40 focus-visible:ring-offset-1",
          emphasizeOnHover &&
            "border border-transparent group-hover/row:border-slate-200 group-hover/row:bg-white/60 dark:group-hover/row:border-navy-600 dark:group-hover/row:bg-navy-700/40",
          open && "bg-slate-100 text-slate-700 dark:bg-navy-700 dark:text-slate-200"
        )}
      >
        <MoreVertical className="h-4 w-4" strokeWidth={2} />
      </button>

      {open ? (
        <div
          role="menu"
          className={cn(
            "absolute z-50 mt-1 min-w-[200px] overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-xl dark:border-navy-600 dark:bg-navy-900",
            align === "end" ? "right-0" : "left-0"
          )}
          onClick={(event) => event.stopPropagation()}
        >
          {items.map((item) => (
            <div key={item.id}>
              {item.separatorAbove ? (
                <div role="separator" className="my-1 h-px bg-slate-100 dark:bg-navy-700" />
              ) : null}
              <button
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => {
                  if (item.disabled) return;
                  close();
                  item.onSelect();
                }}
                className={cn(
                  "flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors",
                  item.destructive
                    ? "text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                    : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-navy-800",
                  item.disabled && "cursor-not-allowed opacity-50 hover:bg-transparent"
                )}
              >
                {item.icon ? (
                  <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center">
                    {item.icon}
                  </span>
                ) : null}
                <span className="flex-1">{item.label}</span>
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
