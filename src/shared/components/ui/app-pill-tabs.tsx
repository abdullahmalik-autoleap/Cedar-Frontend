"use client";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

// ── Types ────────────────────────────────────────────

interface AppPillTabsProps {
  tabs: string[];
  selectedIndex: number;
  onTabChanged: (index: number) => void;
  className?: string;
}

// ── Component ────────────────────────────────────────

export const AppPillTabs = ({
  tabs,
  selectedIndex,
  onTabChanged,
  className,
}: AppPillTabsProps) => {
  return (
    <div className={cn("flex h-11", className)}>
      {tabs.map((tab, i) => {
        const selected = i === selectedIndex;
        const isFirst = i === 0;
        const isLast = i === tabs.length - 1;

        return (
          <button
            key={tab}
            type="button"
            onClick={() => onTabChanged(i)}
            className={cn(
              "flex h-11 flex-1 cursor-pointer items-center justify-center transition-colors",
              selected
                ? "border-2 border-teal-700 bg-teal-50"
                : "border border-slate-300 bg-transparent",
              isFirst && "rounded-l-full",
              isLast && "rounded-r-full",
            )}
          >
            <span
              className={cn(
                textStyle.body,
                "truncate",
                selected ? "text-teal-700" : "text-slate-900",
              )}
            >
              {tab}
            </span>
          </button>
        );
      })}
    </div>
  );
};
