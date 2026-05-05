"use client";

import { forwardRef, type InputHTMLAttributes, type ReactNode, useId } from "react";

import { cn } from "@/shared/lib/cn";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
  label?: string;
  errorMessage?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      errorMessage,
      hint,
      leftIcon,
      rightIcon,
      error: errorProp,
      disabled,
      id: externalId,
      className,
      ...props
    },
    ref,
  ) => {
    const autoId = useId();
    const inputId = externalId ?? autoId;
    const hasError = Boolean(errorMessage) || Boolean(errorProp);
    const message = errorMessage ?? hint;
    const hasWrapper = label || leftIcon || rightIcon || message;

    const inputEl = (
      <input
        ref={ref}
        id={inputId}
        disabled={disabled}
        aria-invalid={hasError || undefined}
        {...props}
        className={cn(
          "w-full rounded-lg border bg-slate-50 px-3 py-2.5 text-sm text-slate-900 shadow-xs outline-none transition-colors",
          "placeholder:text-slate-400",
          "dark:bg-[#2D3B52] dark:text-slate-100 dark:placeholder:text-slate-500 dark:border-[#243044]",
          hasError
            ? "border-red-700 ring-2 ring-red-500/20 focus:border-red-700 focus:ring-red-500/20 dark:border-red-400 dark:ring-red-400/20"
            : "border-slate-200 ring-teal-700/20 focus:border-teal-700 focus:ring-2 dark:focus:border-teal-400 dark:focus:ring-teal-400/30",
          disabled && "cursor-not-allowed opacity-50 bg-slate-100 text-slate-400 dark:bg-[#0C1222] dark:text-slate-500",
          leftIcon ? "pl-10" : undefined,
          rightIcon ? "pr-10" : undefined,
          !hasWrapper && className,
        )}
      />
    );

    if (!hasWrapper) return inputEl;

    return (
      <div className={cn("flex flex-col", className)}>
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              "mb-1.5 text-sm font-semibold leading-normal",
              disabled
                ? "text-slate-400"
                : "text-slate-700 dark:text-slate-200",
            )}
          >
            {label}
          </label>
        )}

        <div className="relative">
          {leftIcon && (
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              {leftIcon}
            </div>
          )}

          {inputEl}

          {rightIcon && (
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400">
              {rightIcon}
            </div>
          )}
        </div>

        {message && (
          <span
            role={hasError ? "alert" : undefined}
            className={cn(
              "mt-1 text-xs font-medium leading-normal",
              hasError
                ? "text-red-500 dark:text-red-400"
                : "text-slate-500 dark:text-slate-400",
            )}
          >
            {message}
          </span>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
