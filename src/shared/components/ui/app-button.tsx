"use client";

import type { ReactNode } from "react";

import { useButtonStyle } from "@/shared/hooks/use-button-style";
import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";
import { getFilled3dClass, getFilledFlatParts } from "@/shared/lib/button-appearance";
import type { FilledButtonIntent } from "@/shared/lib/button-appearance";

// ── Types ────────────────────────────────────────────

export const AppButtonStyle = {
  PRIMARY: "primary",
  SECONDARY: "secondary",
  DESTRUCTIVE: "destructive",
  WARNING: "warning",
  // Legacy aliases kept for compatibility with existing screens.
  ACCENT: "accent",
  ERROR: "error",
  SUCCESS: "success",
  INFO: "info",
  DISABLED: "disabled",
} as const;
export type AppButtonStyle = (typeof AppButtonStyle)[keyof typeof AppButtonStyle];

export const AppButtonType = {
  FILLED: "filled",
  DIM: "dim",
  OUTLINED: "outlined",
  GHOST: "ghost",
  WHITE: "white",
  // Legacy aliases kept for compatibility with existing screens.
  FILL_ALTERNATIVE: "fillAlternative",
  OUTLINE_ALTERNATIVE: "outlineAlternative",
} as const;
export type AppButtonType = (typeof AppButtonType)[keyof typeof AppButtonType];

export const AppButtonSize = {
  XS: "xs",
  SM: "sm",
  MD: "md",
  LG: "lg",
  XL: "xl",
} as const;
export type AppButtonSize = (typeof AppButtonSize)[keyof typeof AppButtonSize];

interface AppButtonProps {
  text?: string;
  onPress?: () => void;
  buttonStyle?: AppButtonStyle;
  buttonType?: AppButtonType;
  size?: AppButtonSize;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  loading?: boolean;
  iconOnly?: boolean;
  expand?: boolean;
  height?: number;
  className?: string;
}

// ── Color resolution ────────────────────────────────

interface ResolvedClasses {
  bg: string;
  fg: string;
  border: string;
  hover: string;
  focus: string;
  shadow?: string;
}

const DISABLED_CLASSES: ResolvedClasses = {
  bg: "bg-slate-200",
  fg: "text-slate-500",
  border: "border border-slate-200",
  hover: "",
  focus: "",
};

type ButtonIntent = "primary" | "secondary" | "destructive" | "warning";
type ButtonVariant = "filled" | "dim" | "outlined" | "ghost" | "white";

const STYLE_ALIASES: Record<Exclude<AppButtonStyle, "disabled">, ButtonIntent> = {
  primary: "primary",
  secondary: "secondary",
  destructive: "destructive",
  warning: "warning",
  accent: "warning",
  error: "destructive",
  success: "primary",
  info: "secondary",
};

const TYPE_ALIASES: Record<AppButtonType, ButtonVariant> = {
  filled: "filled",
  dim: "dim",
  outlined: "outlined",
  ghost: "ghost",
  white: "white",
  fillAlternative: "dim",
  outlineAlternative: "ghost",
};

const SIZE_CLASSES: Record<AppButtonSize, string> = {
  xs: "h-7 px-2.5 text-xs",
  sm: "h-8 px-3 text-[13px]",
  md: "h-9 px-4 text-sm",
  lg: "h-10 px-5 text-sm",
  xl: "h-11 px-6 text-[15px]",
};

function resolveClasses(
  style: AppButtonStyle,
  type: AppButtonType,
  isDisabled: boolean,
  use3dFilledStyle: boolean,
): ResolvedClasses {
  if (isDisabled) return DISABLED_CLASSES;

  const intent = STYLE_ALIASES[style as Exclude<AppButtonStyle, "disabled">];
  const variant = TYPE_ALIASES[type];
  const focus = "focus-visible:ring-2 focus-visible:ring-teal-700/40 focus-visible:ring-offset-2";

  if (variant === "white") {
    return {
      bg: "bg-white",
      fg: "text-slate-700",
      border: "border border-slate-200",
      hover: "hover:bg-slate-50 hover:border-slate-300",
      focus,
      shadow: "shadow-xs",
    };
  }

  if (use3dFilledStyle && variant === "filled") {
    const filledIntent = intent as FilledButtonIntent;
    return {
      bg: getFilled3dClass(filledIntent),
      fg: "text-white",
      border: "border border-transparent",
      hover: "",
      focus: "",
    };
  }

  if (intent === "primary") {
    if (variant === "filled") return { ...getFilledFlatParts("primary"), focus };
    if (variant === "dim") return { bg: "bg-teal-50", fg: "text-teal-700", border: "border border-teal-100", hover: "hover:bg-teal-100", focus };
    if (variant === "outlined") return { bg: "bg-transparent", fg: "text-teal-700", border: "border border-teal-700", hover: "hover:bg-teal-50", focus };
    return { bg: "bg-transparent", fg: "text-teal-700", border: "border border-transparent", hover: "hover:bg-teal-50", focus };
  }

  if (intent === "secondary") {
    if (variant === "filled") return { ...getFilledFlatParts("secondary"), focus };
    if (variant === "dim") return { bg: "bg-slate-100", fg: "text-slate-700", border: "border border-slate-200", hover: "hover:bg-slate-200", focus };
    if (variant === "outlined") return { bg: "bg-transparent", fg: "text-slate-700", border: "border border-slate-300", hover: "hover:bg-slate-50 hover:border-slate-400", focus };
    return { bg: "bg-transparent", fg: "text-slate-600", border: "border border-transparent", hover: "hover:bg-slate-100", focus };
  }

  if (intent === "destructive") {
    if (variant === "filled") return { ...getFilledFlatParts("destructive"), focus };
    if (variant === "dim") return { bg: "bg-red-50", fg: "text-red-700", border: "border border-red-100", hover: "hover:bg-red-100", focus };
    if (variant === "outlined") return { bg: "bg-transparent", fg: "text-red-700", border: "border border-red-200", hover: "hover:bg-red-50 hover:border-red-700", focus };
    return { bg: "bg-transparent", fg: "text-red-700", border: "border border-transparent", hover: "hover:bg-red-50", focus };
  }

  if (variant === "filled") return { ...getFilledFlatParts("warning"), focus };
  if (variant === "dim") return { bg: "bg-amber-50", fg: "text-amber-700", border: "border border-amber-100", hover: "hover:bg-amber-100", focus };
  if (variant === "outlined") return { bg: "bg-transparent", fg: "text-amber-600", border: "border border-amber-100", hover: "hover:bg-amber-50 hover:border-amber-600", focus };
  return { bg: "bg-transparent", fg: "text-amber-600", border: "border border-transparent", hover: "hover:bg-amber-50", focus };
}

// ── Component ────────────────────────────────────────

export const AppButton = ({
  text,
  onPress,
  buttonStyle = "primary",
  buttonType = "filled",
  size = "md",
  leftIcon,
  rightIcon,
  loading = false,
  iconOnly = false,
  expand = false,
  height,
  className,
}: AppButtonProps) => {
  const { buttonStyle: activeButtonStyle } = useButtonStyle();
  const isDisabled = !onPress || buttonStyle === "disabled" || loading;
  const use3dFilledStyle = activeButtonStyle === "3d";
  const classes = resolveClasses(buttonStyle, buttonType, isDisabled, use3dFilledStyle);
  const has3dPressEffect = use3dFilledStyle && TYPE_ALIASES[buttonType] === "filled";
  const showIconOnly = iconOnly && Boolean(leftIcon || rightIcon);
  const buttonSize = showIconOnly
    ? ({
        xs: "h-7 w-7",
        sm: "h-8 w-8",
        md: "h-9 w-9",
        lg: "h-10 w-10",
        xl: "h-11 w-11",
      } as const)[size]
    : SIZE_CLASSES[size];

  return (
    <button
      type="button"
      onClick={isDisabled ? undefined : onPress}
      disabled={isDisabled}
      aria-busy={loading}
      aria-label={showIconOnly ? text : undefined}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-lg font-semibold transition-all duration-120 ease-out",
        textStyle.label,
        classes.bg,
        classes.fg,
        classes.border,
        classes.shadow,
        !isDisabled && classes.hover,
        !isDisabled && classes.focus,
        !isDisabled && !has3dPressEffect && "active:scale-[0.98]",
        !isDisabled && "cursor-pointer",
        isDisabled && "cursor-not-allowed opacity-40",
        buttonSize,
        expand ? "w-full" : "",
        className,
      )}
      style={height ? { height: `${height}px` } : undefined}
    >
      {loading ? (
        <span className="h-[15px] w-[15px] animate-spin rounded-full border-2 border-current border-r-transparent" />
      ) : (
        <>
          {leftIcon}
          {!showIconOnly && text ? <span className="truncate text-center">{text}</span> : null}
          {rightIcon}
        </>
      )}
    </button>
  );
};
