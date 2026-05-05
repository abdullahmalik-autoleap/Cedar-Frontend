"use client";

import { type ReactNode, useRef, useState, useCallback, useEffect } from "react";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

// ── Types ────────────────────────────────────────────

export const AppInputFieldState = {
  EMPTY: "empty",
  FILLED: "filled",
  DISABLED: "disabled",
  ERROR: "error",
} as const;
export type AppInputFieldState = (typeof AppInputFieldState)[keyof typeof AppInputFieldState];

interface AppInputFieldProps {
  placeholder: string;
  value?: string;
  state?: AppInputFieldState;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fixedText?: string;
  infoText?: string;
  onChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
  onClick?: () => void;
  type?: string;
  maxLength?: number;
  inputMode?: "text" | "numeric" | "decimal" | "search";
  autoFocus?: boolean;
  className?: string;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

// ── Component ────────────────────────────────────────

export const AppInputField = ({
  placeholder,
  value,
  state = "empty",
  leftIcon,
  rightIcon,
  fixedText,
  infoText,
  onChange,
  onSubmit,
  onClick,
  type = "text",
  maxLength,
  inputMode,
  autoFocus,
  className,
  inputRef,
}: AppInputFieldProps) => {
  const [focused, setFocused] = useState(false);
  const fallbackRef = useRef<HTMLInputElement>(null);
  const ref = inputRef ?? fallbackRef;

  const isDisabled = state === "disabled";
  const isError = state === "error";

  const borderColor = isError
    ? "border-red-700"
    : focused
      ? "border-2 border-teal-700"
      : "border-slate-200";

  const bgColor = isDisabled ? "bg-slate-100" : "bg-slate-50";

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && onSubmit) {
        onSubmit(e.currentTarget.value);
      }
    },
    [onSubmit],
  );

  useEffect(() => {
    if (autoFocus && ref.current) {
      ref.current.focus();
    }
  }, [autoFocus, ref]);

  return (
    <div className={cn("flex flex-col", className)}>
      <div
        className={cn(
          "flex h-12 items-center rounded-lg px-3 shadow-xs transition-colors duration-200",
          bgColor,
          borderColor,
          !isError && !focused && "border",
        )}
      >
        {leftIcon && (
          <div className="mr-2 flex h-6 w-6 shrink-0 items-center justify-center">
            {leftIcon}
          </div>
        )}

        {fixedText && (
          <>
            <span className={cn(textStyle.body, isDisabled ? "text-slate-500" : "text-slate-900")}>
              {fixedText}
            </span>
            <div className="w-2" />
          </>
        )}

        <input
          ref={ref}
          type={type}
          value={value}
          placeholder={placeholder}
          disabled={isDisabled}
          maxLength={maxLength}
          inputMode={inputMode}
          onChange={onChange ? (e) => onChange(e.target.value) : undefined}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={handleKeyDown}
          onClick={onClick}
          className={cn(
            "flex-1 min-w-0 bg-transparent outline-none",
            textStyle.body,
            isDisabled ? "text-slate-500 placeholder:text-slate-500" : "text-slate-900 placeholder:text-slate-400",
          )}
        />

        {rightIcon && (
          <div className="ml-2 flex h-6 w-6 shrink-0 items-center justify-center">
            {rightIcon}
          </div>
        )}
      </div>

      {infoText && (
        <span
          className={cn(
            "mt-0.5 px-4",
            textStyle.captionMedium,
            isError ? "text-red-700" : "text-slate-500",
          )}
        >
          {infoText}
        </span>
      )}
    </div>
  );
};
