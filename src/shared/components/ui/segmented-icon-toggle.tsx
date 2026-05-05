"use client";

import { useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { cn } from "@/shared/lib/cn";

export interface SegmentedIconToggleOption<T extends string> {
  value: T;
  /** Icon node — sized to ~14px, no labels. */
  icon: ReactNode;
  /** Accessible name + tooltip text. */
  ariaLabel: string;
}

export interface SegmentedIconToggleProps<T extends string> {
  value: T;
  onChange: (next: T) => void;
  options: ReadonlyArray<SegmentedIconToggleOption<T>>;
  /** ARIA group label for the radiogroup. */
  ariaLabel?: string;
  className?: string;
  size?: "sm" | "md";
  disabled?: boolean;
}

// Outer track height vs. inner segment height. Outer carries `p-0.5` (4px
// total) so the segment height needs to be smaller than the outer height —
// otherwise the active pill spills past the rounded track.
const SIZE_CLASSES: Record<NonNullable<SegmentedIconToggleProps<string>["size"]>, string> = {
  sm: "h-8",
  md: "h-9",
};

const SEGMENT_CLASSES: Record<NonNullable<SegmentedIconToggleProps<string>["size"]>, string> = {
  sm: "h-7 w-7",
  md: "h-8 w-8",
};

/**
 * Compact icon-only segmented control. Used for view-mode toggles
 * (e.g. list / grid). Active segment renders a filled "pill" that sits
 * cleanly inside the padded track. Hover/focus on a segment surfaces a
 * portal-based tooltip that matches the rest of the system (see
 * `card-header-info.tsx`, sidebar nav).
 */
export function SegmentedIconToggle<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
  className,
  size = "sm",
  disabled,
}: SegmentedIconToggleProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-lg border border-slate-200 bg-slate-50/80 p-0.5 dark:border-navy-600 dark:bg-navy-800/60",
        SIZE_CLASSES[size],
        disabled && "pointer-events-none opacity-50",
        className
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <SegmentButton
            key={option.value}
            active={active}
            label={option.ariaLabel}
            sizeClass={SEGMENT_CLASSES[size]}
            onClick={() => {
              if (!active) onChange(option.value);
            }}
          >
            {option.icon}
          </SegmentButton>
        );
      })}
    </div>
  );
}

interface SegmentButtonProps {
  active: boolean;
  label: string;
  sizeClass: string;
  onClick: () => void;
  children: ReactNode;
}

function SegmentButton({ active, label, sizeClass, onClick, children }: SegmentButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const [tipPos, setTipPos] = useState<{ top: number; left: number } | null>(null);

  function show() {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    setTipPos({ top: rect.top, left: rect.left + rect.width / 2 });
  }
  function hide() {
    setTipPos(null);
  }

  return (
    <>
      <button
        ref={ref}
        type="button"
        role="radio"
        aria-checked={active}
        aria-label={label}
        onClick={() => {
          hide();
          onClick();
        }}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        className={cn(
          "inline-flex items-center justify-center rounded-md transition-colors",
          sizeClass,
          active
            ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/80 dark:bg-navy-900 dark:text-slate-100 dark:ring-navy-600"
            : "text-slate-500 hover:bg-white/70 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-navy-700/40 dark:hover:text-slate-100"
        )}
      >
        {children}
      </button>
      {tipPos
        ? createPortal(
            <span
              role="tooltip"
              style={{ top: tipPos.top, left: tipPos.left }}
              className="pointer-events-none fixed z-[9999] -translate-x-1/2 -translate-y-[calc(100%+6px)] whitespace-nowrap rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs font-normal text-slate-700 shadow-md dark:border-[#243044] dark:bg-[#111827] dark:text-slate-200"
            >
              {label}
            </span>,
            document.body
          )
        : null}
    </>
  );
}
