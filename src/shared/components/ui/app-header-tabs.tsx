"use client";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

// ── Types ────────────────────────────────────────────

interface AppHeaderTabsProps {
  tabs: string[];
  selectedIndex: number;
  onTabChanged: (index: number) => void;
  className?: string;
}

// ── Component ────────────────────────────────────────

export const AppHeaderTabs = ({
  tabs,
  selectedIndex,
  onTabChanged,
  className,
}: AppHeaderTabsProps) => {
  return (
    <div
      className={cn(
        "flex border-b border-slate-200 bg-white",
        className,
      )}
    >
      {tabs.map((tab, i) => {
        const isSelected = i === selectedIndex;

        return (
          <button
            key={tab}
            type="button"
            onClick={() => onTabChanged(i)}
            className={cn(
              "flex-1 cursor-pointer py-2 text-center transition-colors",
              textStyle.label,
              isSelected
                ? "border-b-2 border-teal-700 text-teal-700"
                : "text-slate-500",
            )}
          >
            {tab}
          </button>
        );
      })}
    </div>
  );
};
