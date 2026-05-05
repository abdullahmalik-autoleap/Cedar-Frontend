"use client"; // Client: reads ButtonStyleContext for flat/3D preference

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ChevronDown } from "lucide-react";

import { useButtonStyle } from "@/shared/hooks/use-button-style";
import type { ButtonSize } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/cn";

// ── Types ────────────────────────────────────────────

type SplitButtonVariant = "primary" | "secondary";

interface SplitButtonProps {
  children: ReactNode;
  variant?: SplitButtonVariant;
  size?: ButtonSize;
  leftIcon?: ReactNode;
  disabled?: boolean;
  loading?: boolean;
  onAction?: () => void;
  onMenuToggle?: () => void;
  menuOpen?: boolean;
  actionProps?: ButtonHTMLAttributes<HTMLButtonElement>;
  menuProps?: ButtonHTMLAttributes<HTMLButtonElement>;
  className?: string;
}

// ── Size tokens ──────────────────────────────────────

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: "h-7 px-2.5 text-xs",
  sm: "h-8 px-3 text-sm",
  md: "h-9 px-4 text-sm",
  lg: "h-10 px-5 text-sm",
  xl: "h-11 px-6 text-sm",
};

const CHEVRON_SIZE: Record<ButtonSize, string> = {
  xs: "h-7 w-6",
  sm: "h-8 w-7",
  md: "h-9 w-8",
  lg: "h-10 w-9",
  xl: "h-11 w-10",
};

const ICON_SIZE: Record<ButtonSize, string> = {
  xs: "h-3 w-3",
  sm: "h-3.5 w-3.5",
  md: "h-3.5 w-3.5",
  lg: "h-4 w-4",
  xl: "h-4 w-4",
};

// ── Variant styles (monotone: both parts share the same base) ──

interface ModeTokens {
  action: string;
  chevron: string;
  chevronOpen: string;
  divider: string;
  wrapper: string;
}

interface VariantTokens {
  flat: ModeTokens;
  threeD: ModeTokens;
}

/*
 * 3D primary gradient — composed from `teal-{600,700,800,900}` Tailwind
 * utilities rather than hex literals so the `[data-brand="big-o"]` /
 * `[data-brand="midas"]` cascade (which rebinds `--color-teal-*`) re-skins
 * the gradient for free. Under AutoLeap this lands in the same teal
 * neighborhood as the rest of the `.btn-3d-*` primitives in globals.css;
 * under Big O it resolves to the red scale, under Midas the gold scale.
 */
const PRIMARY_3D_BASE =
  "bg-gradient-to-b from-teal-600 to-teal-800 text-white [text-shadow:0_1px_1px_rgba(0,0,0,0.15)]";
const PRIMARY_3D_HOVER = "hover:from-teal-500 hover:to-teal-700";
const PRIMARY_3D_OPEN =
  "bg-gradient-to-b from-teal-800 to-teal-900 text-white [text-shadow:0_1px_1px_rgba(0,0,0,0.15)]";
/*
 * Outer shadow color kept neutral (rgba 0,0,0) instead of teal-tinted so
 * it doesn't clash with Big O red / Midas gold fills. Inset highlights
 * and drop values remain identical to the previous teal-specific version.
 */
const PRIMARY_3D_SHADOW =
  "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2),inset_0_-1px_0_0_rgba(0,0,0,0.15),0_1px_2px_0_rgba(0,0,0,0.2),0_2px_6px_-1px_rgba(0,0,0,0.12)]";

const VARIANT_TOKENS: Record<SplitButtonVariant, VariantTokens> = {
  primary: {
    flat: {
      action: "bg-teal-700 text-white hover:bg-teal-800",
      chevron: "bg-teal-700 text-white hover:bg-teal-800",
      chevronOpen: "bg-teal-800 text-white",
      divider: "border-l border-white/15",
      wrapper: "",
    },
    threeD: {
      action: `${PRIMARY_3D_BASE} ${PRIMARY_3D_HOVER}`,
      chevron: `${PRIMARY_3D_BASE} ${PRIMARY_3D_HOVER}`,
      chevronOpen: PRIMARY_3D_OPEN,
      divider: "border-l border-white/15",
      wrapper: PRIMARY_3D_SHADOW,
    },
  },
  secondary: {
    flat: {
      action: "bg-slate-100 text-slate-700 hover:bg-slate-200",
      chevron: "bg-slate-100 text-slate-600 hover:bg-slate-200",
      chevronOpen: "bg-slate-200 text-slate-600",
      divider: "border-l border-slate-300",
      wrapper: "border border-slate-200",
    },
    threeD: {
      action: "bg-slate-100 text-slate-700 hover:bg-slate-200",
      chevron: "bg-slate-100 text-slate-600 hover:bg-slate-200",
      chevronOpen: "bg-slate-200 text-slate-600",
      divider: "border-l border-slate-300",
      wrapper: "border border-slate-200",
    },
  },
};

// ── Focus ring ───────────────────────────────────────

const FOCUS_RING =
  "focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 focus-visible:relative focus-visible:z-10";

// ── Component ────────────────────────────────────────

export const SplitButton = ({
  children,
  variant = "primary",
  size = "md",
  leftIcon,
  disabled = false,
  loading = false,
  onAction,
  onMenuToggle,
  menuOpen,
  actionProps,
  menuProps,
  className,
}: SplitButtonProps) => {
  const { buttonStyle } = useButtonStyle();
  const mode = buttonStyle === "3d" ? "threeD" : "flat";
  const tokens = VARIANT_TOKENS[variant][mode];
  const isBusy = disabled || loading;

  return (
    <div
      className={cn(
        "inline-flex overflow-hidden rounded-lg",
        tokens.wrapper,
        isBusy && "opacity-40 cursor-not-allowed",
        className,
      )}
    >
      <button
        type="button"
        disabled={isBusy}
        onClick={onAction}
        aria-busy={loading || undefined}
        {...actionProps}
        className={cn(
          "inline-flex items-center justify-center gap-1.5 font-semibold transition-all duration-120 ease-out cursor-pointer outline-none disabled:cursor-not-allowed",
          SIZE_CLASSES[size],
          tokens.action,
          FOCUS_RING,
          actionProps?.className,
        )}
      >
        {loading ? (
          <span className="h-[15px] w-[15px] shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent" />
        ) : (
          <>
            {leftIcon}
            {children}
          </>
        )}
      </button>
      <button
        type="button"
        disabled={isBusy}
        onClick={onMenuToggle}
        aria-expanded={menuOpen}
        aria-haspopup="true"
        aria-label="More options"
        {...menuProps}
        className={cn(
          "inline-flex shrink-0 items-center justify-center transition-all duration-120 ease-out cursor-pointer outline-none disabled:cursor-not-allowed",
          CHEVRON_SIZE[size],
          menuOpen ? tokens.chevronOpen : tokens.chevron,
          tokens.divider,
          FOCUS_RING,
          menuProps?.className,
        )}
      >
        <ChevronDown className={cn(ICON_SIZE[size], "shrink-0")} strokeWidth={1.5} />
      </button>
    </div>
  );
};
