"use client";

import type { ReactNode } from "react";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

// ── Types ────────────────────────────────────────────

interface AppSelectionChipProps {
  label: string;
  selected: boolean;
  onTap?: () => void;
  icon?: ReactNode;
  className?: string;
}

// ── Component ────────────────────────────────────────

export const AppSelectionChip = ({
  label,
  selected,
  onTap,
  icon,
  className,
}: AppSelectionChipProps) => {
  return (
    <button
      type="button"
      onClick={onTap}
      className={cn(
        "brand-neutral inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-full border px-3 py-2 transition-colors",
        selected
          ? "border-teal-700 bg-teal-50"
          : "border-slate-200 bg-white",
        className,
      )}
    >
      {icon && (
        <span className="mr-2.5 flex h-4 w-4 items-center justify-center">{icon}</span>
      )}
      <span
        className={cn(
          textStyle.body,
          "text-center",
          selected ? "text-teal-700" : "text-slate-900",
        )}
      >
        {label}
      </span>
    </button>
  );
};
