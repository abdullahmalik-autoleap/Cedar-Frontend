"use client";

import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

// ── Types ────────────────────────────────────────────

interface AppHeaderProps {
  title: string;
  onBack?: () => void;
  rightIcon?: ReactNode;
  tabs?: ReactNode;
  progressBar?: ReactNode;
  showBottomBorder?: boolean;
}

// ── Component ────────────────────────────────────────

export const AppHeader = ({
  title,
  onBack,
  rightIcon,
  tabs,
  progressBar,
  showBottomBorder = true,
}: AppHeaderProps) => {
  return (
    <div
      className={cn(
        "bg-white",
        showBottomBorder && "border-b border-slate-200",
      )}
    >
      <div className="flex items-center">
        <button
          type="button"
          onClick={onBack}
          className="flex h-16 w-14 shrink-0 items-center justify-center rounded-full cursor-pointer"
          aria-label="Go back"
        >
          <ArrowLeft className="h-6 w-6 text-slate-900" />
        </button>

        <span
          className={cn(
            textStyle.h4,
            "flex-1 truncate text-center text-slate-900",
          )}
        >
          {title}
        </span>

        <div className="flex h-16 w-14 shrink-0 items-center justify-center">
          {rightIcon}
        </div>
      </div>

      {tabs}
      {progressBar}
    </div>
  );
};
