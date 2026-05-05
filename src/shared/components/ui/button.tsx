"use client"; // Client: reads ButtonStyleContext for flat/3D preference

import type { ButtonHTMLAttributes, ReactNode } from "react";

import { useButtonStyle } from "@/shared/hooks/use-button-style";
import {
  isFilledVariant,
  resolveButtonAppearance,
  type SharedButtonVariant,
} from "@/shared/lib/button-appearance";
import { cn } from "@/shared/lib/cn";

// ── Types ────────────────────────────────────────────

export type ButtonSize = "xs" | "sm" | "md" | "lg" | "xl";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: SharedButtonVariant;
  size?: ButtonSize;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  iconOnly?: boolean;
  loading?: boolean;
  expand?: boolean;
  onDark?: boolean;
  /**
   * Force the 3D filled appearance for filled variants (`primary`,
   * `secondary`, `destructive`, `warning`) regardless of the user's
   * `data-button-style` preference. Use sparingly — only for THE
   * single primary CTA on a page (per the design rule that 3D belongs
   * exclusively to the highest-emphasis action on a screen).
   */
  force3d?: boolean;
}

// ── Size tokens ──────────────────────────────────────

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: "h-7 px-2.5 text-xs",
  sm: "h-8 px-3 text-sm",
  md: "h-9 px-4 text-sm",
  lg: "h-10 px-5 text-sm",
  xl: "h-11 px-6 text-sm",
};

const ICON_ONLY_SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: "h-7 w-7 text-xs",
  sm: "h-8 w-8 text-sm",
  md: "h-9 w-9 text-sm",
  lg: "h-10 w-10 text-sm",
  xl: "h-11 w-11 text-sm",
};

// ── Component ────────────────────────────────────────

export const Button = ({
  className,
  variant = "primary",
  size = "md",
  leftIcon,
  rightIcon,
  iconOnly = false,
  loading = false,
  expand = false,
  onDark = false,
  force3d = false,
  disabled,
  children,
  ...props
}: ButtonProps) => {
  const { buttonStyle } = useButtonStyle();
  const { variantClass, focusClass, use3dFilled } = resolveButtonAppearance(
    variant,
    force3d ? "3d" : buttonStyle,
    onDark,
  );
  const isBusy = Boolean(loading || disabled);

  return (
    <button
      {...props}
      type={props.type ?? "button"}
      disabled={isBusy}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-lg font-semibold transition-all duration-120 ease-out cursor-pointer disabled:cursor-not-allowed disabled:opacity-40",
        iconOnly ? ICON_ONLY_SIZE_CLASSES[size] : SIZE_CLASSES[size],
        focusClass,
        variantClass,
        !use3dFilled && isFilledVariant(variant) && "active:scale-[0.98]",
        expand && "w-full",
        className,
      )}
    >
      {loading ? (
        <span className="h-[15px] w-[15px] shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent" />
      ) : (
        <>
          {leftIcon}
          {children}
          {rightIcon}
        </>
      )}
    </button>
  );
};
