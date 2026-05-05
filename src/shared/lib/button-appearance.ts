/**
 * Shared visual tokens for Button, ButtonLink, and AppButton filled intents.
 * Keeps flat vs 3D behavior aligned with `data-button-style` on the document root.
 */

export type FilledButtonIntent = "primary" | "secondary" | "destructive" | "warning";

export type SharedButtonVariant =
  | FilledButtonIntent
  | "dim"
  | "outline"
  | "ghost"
  | "white";

const FILLED_3D_CLASS: Record<FilledButtonIntent, string> = {
  primary: "btn-3d-primary",
  secondary: "btn-3d-secondary",
  destructive: "btn-3d-destructive",
  warning: "btn-3d-warning",
};

/** Single class string for shadcn-style Button / Link primitives */
const FILLED_FLAT_COMBINED: Record<FilledButtonIntent, string> = {
  primary:
    "border border-teal-700 bg-teal-700 text-white hover:border-teal-800 hover:bg-teal-800",
  secondary: "border border-slate-900 bg-slate-900 text-white hover:bg-slate-800",
  destructive:
    "border border-red-700 bg-red-700 text-white hover:border-red-800 hover:bg-red-800",
  warning:
    "border border-amber-600 bg-amber-600 text-white hover:border-amber-700 hover:bg-amber-700",
};

type SoftVariantKey = Exclude<SharedButtonVariant, FilledButtonIntent>;

const SOFT_VARIANT_COMBINED: Record<SoftVariantKey, string> = {
  dim: "border border-teal-100 bg-teal-50 text-teal-700 hover:bg-teal-100",
  outline:
    "border border-slate-300 bg-transparent text-slate-700 hover:border-slate-400 hover:bg-slate-50",
  ghost: "border border-transparent bg-transparent text-slate-600 hover:bg-slate-100",
  white:
    "border border-slate-200 bg-white text-slate-700 shadow-xs hover:border-slate-300 hover:bg-slate-50",
};

const SOFT_VARIANT_ON_DARK: Record<SoftVariantKey, string> = {
  dim: "border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700",
  outline:
    "border border-slate-600 bg-transparent text-slate-200 hover:border-slate-500 hover:bg-slate-800",
  ghost: "border border-transparent bg-transparent text-slate-300 hover:bg-slate-800",
  white:
    "border border-slate-600 bg-slate-800 text-slate-200 shadow-xs hover:border-slate-500 hover:bg-slate-700",
};

export interface ButtonAppearance {
  variantClass: string;
  focusClass: string;
  use3dFilled: boolean;
}

export function resolveButtonAppearance(
  variant: SharedButtonVariant,
  buttonStylePreference: "flat" | "3d",
  onDark = false,
): ButtonAppearance {
  const isFilled =
    variant === "primary" ||
    variant === "secondary" ||
    variant === "destructive" ||
    variant === "warning";

  const use3dFilled = buttonStylePreference === "3d" && isFilled;
  const focusClass = "focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2";

  if (use3dFilled) {
    return {
      variantClass: FILLED_3D_CLASS[variant as FilledButtonIntent],
      focusClass,
      use3dFilled: true,
    };
  }

  if (isFilled) {
    return {
      variantClass: FILLED_FLAT_COMBINED[variant as FilledButtonIntent],
      focusClass,
      use3dFilled: false,
    };
  }

  const softKey = variant as SoftVariantKey;
  const map = onDark ? SOFT_VARIANT_ON_DARK : SOFT_VARIANT_COMBINED;

  return {
    variantClass: map[softKey],
    focusClass,
    use3dFilled: false,
  };
}

/** For AppButton-style split class lists (filled + flat mode only) */
export function getFilledFlatParts(intent: FilledButtonIntent): {
  bg: string;
  fg: string;
  border: string;
  hover: string;
} {
  switch (intent) {
    case "primary":
      return {
        bg: "bg-teal-700",
        fg: "text-white",
        border: "border border-teal-700",
        hover: "hover:bg-teal-800 hover:border-teal-800",
      };
    case "secondary":
      return {
        bg: "bg-slate-900",
        fg: "text-white",
        border: "border border-slate-900",
        hover: "hover:bg-slate-800",
      };
    case "destructive":
      return {
        bg: "bg-red-700",
        fg: "text-white",
        border: "border border-red-700",
        hover: "hover:bg-red-800 hover:border-red-800",
      };
    case "warning":
      return {
        bg: "bg-amber-600",
        fg: "text-white",
        border: "border border-amber-600",
        hover: "hover:bg-amber-700 hover:border-amber-700",
      };
  }
}

export function getFilled3dClass(intent: FilledButtonIntent): string {
  return FILLED_3D_CLASS[intent];
}

export function isFilledVariant(variant: SharedButtonVariant): boolean {
  return (
    variant === "primary" ||
    variant === "secondary" ||
    variant === "destructive" ||
    variant === "warning"
  );
}
