"use client";

import { forwardRef, useId, type InputHTMLAttributes } from "react";
import { Check, Minus } from "lucide-react";

import { cn } from "@/shared/lib/cn";

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  /** Label rendered next to the checkbox. Wrap is the responsibility of the caller. */
  label?: string;
  /** Render the visual indeterminate state (overrides `checked`'s appearance). */
  indeterminate?: boolean;
  size?: "sm" | "md";
}

/**
 * Accessible checkbox primitive. Uses a visually-hidden native input
 * for keyboard + screen-reader semantics, with a styled box that mirrors
 * the input state.
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, indeterminate, checked, disabled, className, id, size = "md", ...rest }, ref) => {
    const autoId = useId();
    const inputId = id ?? autoId;
    const showCheck = indeterminate ? false : Boolean(checked);
    const showDash = Boolean(indeterminate);

    const boxSize = size === "sm" ? "h-4 w-4" : "h-[18px] w-[18px]";
    const iconSize = size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5";

    return (
      <label
        htmlFor={inputId}
        className={cn(
          "group inline-flex select-none items-center gap-2",
          disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
          className
        )}
      >
        <span className="relative inline-flex">
          <input
            ref={ref}
            id={inputId}
            type="checkbox"
            checked={checked}
            disabled={disabled}
            aria-checked={indeterminate ? "mixed" : Boolean(checked)}
            className="peer sr-only"
            {...rest}
          />
          <span
            aria-hidden
            className={cn(
              "inline-flex items-center justify-center rounded-[5px] border bg-white shadow-xs transition-colors",
              "border-slate-300 dark:border-navy-600 dark:bg-navy-800",
              "peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-teal-600/40 peer-focus-visible:ring-offset-1",
              boxSize,
              (showCheck || showDash) &&
                "border-teal-600 bg-teal-600 text-white dark:border-teal-500 dark:bg-teal-500"
            )}
          >
            {showCheck ? <Check className={cn(iconSize, "stroke-[3]")} /> : null}
            {showDash ? <Minus className={cn(iconSize, "stroke-[3]")} /> : null}
          </span>
        </span>
        {label ? (
          <span className="text-sm text-slate-700 dark:text-slate-200">{label}</span>
        ) : null}
      </label>
    );
  }
);

Checkbox.displayName = "Checkbox";
