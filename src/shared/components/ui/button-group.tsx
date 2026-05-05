"use client"; // Client: useContext for selected state in ButtonGroupItem

import {
  createContext,
  useContext,
  useRef,
  type ButtonHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import type { ButtonSize } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/cn";

// ── Types ────────────────────────────────────────────

interface ButtonGroupContextValue {
  value?: string;
  onValueChange?: (value: string) => void;
  size: ButtonSize;
}

interface ButtonGroupProps {
  children: ReactNode;
  /** Controlled selected value — enables ButtonGroupItem selected styling */
  value?: string;
  onValueChange?: (value: string) => void;
  size?: ButtonSize;
  className?: string;
}

interface ButtonGroupItemProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value"> {
  value: string;
  leftIcon?: ReactNode;
}

// ── Context ──────────────────────────────────────────

const GroupContext = createContext<ButtonGroupContextValue | null>(null);

// ── Size tokens ──────────────────────────────────────

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: "h-7 px-2.5 text-xs",
  sm: "h-8 px-3 text-sm",
  md: "h-9 px-4 text-sm",
  lg: "h-10 px-5 text-sm",
  xl: "h-11 px-6 text-sm",
};

const FOCUS_RING =
  "focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 focus-visible:relative focus-visible:z-10";

// ── Components ───────────────────────────────────────

export const ButtonGroup = ({
  children,
  value,
  onValueChange,
  size = "md",
  className,
}: ButtonGroupProps) => {
  const hasSelection = value !== undefined;
  const containerRef = useRef<HTMLDivElement>(null);

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (!hasSelection || !onValueChange || value === undefined) return;

    const key = e.key;
    if (
      key !== "ArrowRight" &&
      key !== "ArrowDown" &&
      key !== "ArrowLeft" &&
      key !== "ArrowUp" &&
      key !== "Home" &&
      key !== "End"
    ) {
      return;
    }

    const node = containerRef.current;
    if (!node) return;
    const radios = Array.from(
      node.querySelectorAll<HTMLButtonElement>('button[role="radio"]:not([disabled])')
    );
    if (radios.length === 0) return;

    const idx = radios.findIndex((b) => b.dataset.groupItemValue === value);
    if (idx < 0) return;

    e.preventDefault();
    let nextIdx = idx;
    if (key === "ArrowRight" || key === "ArrowDown") {
      nextIdx = (idx + 1) % radios.length;
    } else if (key === "ArrowLeft" || key === "ArrowUp") {
      nextIdx = (idx - 1 + radios.length) % radios.length;
    } else if (key === "Home") {
      nextIdx = 0;
    } else {
      nextIdx = radios.length - 1;
    }

    const next = radios[nextIdx];
    if (!next) return;
    const nextVal = next.dataset.groupItemValue;
    if (nextVal != null && nextVal !== "") {
      onValueChange(nextVal);
      queueMicrotask(() => next.focus());
    }
  }

  return (
    <GroupContext.Provider value={{ value, onValueChange, size }}>
      <div
        ref={hasSelection ? containerRef : undefined}
        role={hasSelection ? "radiogroup" : "group"}
        onKeyDown={hasSelection ? handleKeyDown : undefined}
        className={cn(
          "inline-flex",
          !hasSelection &&
            "*:rounded-none *:border-r-0 [&>*:first-child]:rounded-l-lg [&>*:last-child]:rounded-r-lg [&>*:last-child]:border-r [&>*:focus-visible]:relative [&>*:focus-visible]:z-10",
          className,
        )}
      >
        {children}
      </div>
    </GroupContext.Provider>
  );
};

export const ButtonGroupItem = ({
  value,
  children,
  leftIcon,
  className,
  disabled,
  ...props
}: ButtonGroupItemProps) => {
  const ctx = useContext(GroupContext);
  const isSelected = ctx?.value === value;
  const size = ctx?.size ?? "md";
  const isRadioMode = ctx != null && ctx.onValueChange != null;
  const tabIndex = isRadioMode ? (isSelected ? 0 : -1) : undefined;

  return (
    <button
      type="button"
      role="radio"
      aria-checked={isSelected}
      data-selected={isSelected || undefined}
      data-group-item-value={value}
      tabIndex={tabIndex}
      disabled={disabled}
      onClick={() => ctx?.onValueChange?.(value)}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-none font-semibold outline-none",
        "transition-all duration-120 ease-out cursor-pointer disabled:cursor-not-allowed disabled:opacity-40",
        "border border-slate-300 -ml-px first:ml-0 first:rounded-l-lg last:rounded-r-lg",
        "dark:border-[#243044]",
        FOCUS_RING,
        "dark:focus-visible:ring-teal-700 dark:focus-visible:ring-offset-[#0C1222]",
        SIZE_CLASSES[size],
        "hover:border-slate-400 dark:hover:border-[#243044]",
        isSelected
          ? "relative z-[1] bg-slate-100 text-slate-900 dark:bg-[#1A2234] dark:text-slate-100"
          : "bg-transparent text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#1A2234]",
        className,
      )}
      {...props}
    >
      {leftIcon}
      {children}
    </button>
  );
};
