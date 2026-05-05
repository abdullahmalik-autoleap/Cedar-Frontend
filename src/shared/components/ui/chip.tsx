import type { ReactNode } from "react";

import { cn } from "@/shared/lib/cn";

/**
 * Generic Chip primitive used across catalog tables (status pills, type chips, etc.).
 *
 * Variants are mapped to a soft, low-contrast palette suitable for table cells.
 * For status chips, prefer `dot=true` so the cell carries a visible state cue
 * even at small sizes / for color-blind users.
 */
export type ChipVariant =
  | "neutral"
  | "muted"
  | "teal"
  | "slate"
  | "green"
  | "amber"
  | "red"
  | "blue";

export interface ChipProps {
  label: string;
  variant?: ChipVariant;
  /** When true, render a small leading colored dot. */
  dot?: boolean;
  /** Optional leading icon (rendered to the left of the label). */
  leadingIcon?: ReactNode;
  /** Optional trailing element (e.g. an "×" close button). */
  trailing?: ReactNode;
  size?: "xs" | "sm";
  className?: string;
  title?: string;
}

interface ChipTokens {
  bg: string;
  text: string;
  ring: string;
  dot: string;
}

const VARIANT_TOKENS: Record<ChipVariant, ChipTokens> = {
  neutral: {
    bg: "bg-slate-50 dark:bg-navy-800",
    text: "text-slate-700 dark:text-slate-200",
    ring: "ring-slate-200/70 dark:ring-navy-600",
    dot: "bg-slate-400 dark:bg-slate-500",
  },
  muted: {
    bg: "bg-slate-100 dark:bg-navy-800/80",
    text: "text-slate-500 dark:text-slate-400",
    ring: "ring-slate-200/60 dark:ring-navy-700",
    dot: "bg-slate-400 dark:bg-slate-500",
  },
  teal: {
    bg: "bg-teal-50 dark:bg-teal-500/15",
    text: "text-teal-700 dark:text-teal-300",
    ring: "ring-teal-200/70 dark:ring-teal-500/30",
    dot: "bg-teal-500 dark:bg-teal-400",
  },
  slate: {
    bg: "bg-slate-100 dark:bg-navy-800",
    text: "text-slate-700 dark:text-slate-200",
    ring: "ring-slate-200/70 dark:ring-navy-600",
    dot: "bg-slate-500 dark:bg-slate-400",
  },
  green: {
    bg: "bg-emerald-50 dark:bg-emerald-500/15",
    text: "text-emerald-700 dark:text-emerald-300",
    ring: "ring-emerald-200/70 dark:ring-emerald-500/30",
    dot: "bg-emerald-500 dark:bg-emerald-400",
  },
  amber: {
    bg: "bg-amber-50 dark:bg-amber-500/15",
    text: "text-amber-700 dark:text-amber-300",
    ring: "ring-amber-200/70 dark:ring-amber-500/30",
    dot: "bg-amber-500 dark:bg-amber-400",
  },
  red: {
    bg: "bg-red-50 dark:bg-red-500/15",
    text: "text-red-700 dark:text-red-300",
    ring: "ring-red-200/70 dark:ring-red-500/30",
    dot: "bg-red-500 dark:bg-red-400",
  },
  blue: {
    bg: "bg-blue-50 dark:bg-blue-500/15",
    text: "text-blue-700 dark:text-blue-300",
    ring: "ring-blue-200/70 dark:ring-blue-500/30",
    dot: "bg-blue-500 dark:bg-blue-400",
  },
};

const SIZE_CLASSES: Record<NonNullable<ChipProps["size"]>, string> = {
  xs: "h-5 px-1.5 text-[11px] gap-1",
  sm: "h-6 px-2 text-xs gap-1.5",
};

const DOT_SIZE: Record<NonNullable<ChipProps["size"]>, string> = {
  xs: "h-1.5 w-1.5",
  sm: "h-2 w-2",
};

export function Chip({
  label,
  variant = "neutral",
  dot,
  leadingIcon,
  trailing,
  size = "sm",
  className,
  title,
}: ChipProps) {
  const tokens = VARIANT_TOKENS[variant];
  return (
    <span
      title={title}
      className={cn(
        "inline-flex items-center rounded-full font-medium ring-1 ring-inset",
        SIZE_CLASSES[size],
        tokens.bg,
        tokens.text,
        tokens.ring,
        className
      )}
    >
      {dot ? (
        <span aria-hidden className={cn("shrink-0 rounded-full", DOT_SIZE[size], tokens.dot)} />
      ) : null}
      {leadingIcon}
      <span className="truncate">{label}</span>
      {trailing}
    </span>
  );
}
