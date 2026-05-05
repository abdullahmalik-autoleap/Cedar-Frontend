"use client";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

// ── Types ────────────────────────────────────────────

export const AppSelectionTabsLayout = {
  TWO_HORIZONTAL: "twoHorizontal",
  THREE_HORIZONTAL: "threeHorizontal",
  FOUR_HORIZONTAL: "fourHorizontal",
  FOUR_GRID: "fourGrid",
} as const;
export type AppSelectionTabsLayout = (typeof AppSelectionTabsLayout)[keyof typeof AppSelectionTabsLayout];

interface AppSelectionTabsProps {
  tabs: string[];
  selectedIndex: number;
  onTabChanged: (index: number) => void;
  layout: AppSelectionTabsLayout;
  className?: string;
}

// ── Component ────────────────────────────────────────

export const AppSelectionTabs = ({
  tabs,
  selectedIndex,
  onTabChanged,
  layout,
  className,
}: AppSelectionTabsProps) => {
  if (layout === "fourGrid") {
    return (
      <div className={cn("grid grid-cols-2", className)}>
        {tabs.map((tab, i) => (
          <TabCell
            key={tab}
            label={tab}
            selected={i === selectedIndex}
            onTap={() => onTabChanged(i)}
            position={i}
            total={4}
            isGrid
          />
        ))}
      </div>
    );
  }

  return (
    <div className={cn("flex", className)}>
      {tabs.map((tab, i) => (
        <TabCell
          key={tab}
          label={tab}
          selected={i === selectedIndex}
          onTap={() => onTabChanged(i)}
          position={i}
          total={tabs.length}
        />
      ))}
    </div>
  );
};

// ── Cell ─────────────────────────────────────────────

interface TabCellProps {
  label: string;
  selected: boolean;
  onTap: () => void;
  position: number;
  total: number;
  isGrid?: boolean;
}

function TabCell({ label, selected, onTap, position, total, isGrid }: TabCellProps) {
  const isFirst = position === 0;
  const isLast = position === total - 1;

  const borderColor = selected ? "border-teal-700" : "border-slate-300";
  const borderWidth = selected ? "border-2" : "border";

  let roundedClasses = "";
  if (isGrid) {
    if (position === 0) roundedClasses = "rounded-tl-lg";
    else if (position === 1) roundedClasses = "rounded-tr-lg";
    else if (position === 2) roundedClasses = "rounded-bl-lg";
    else if (position === 3) roundedClasses = "rounded-br-lg";
  } else {
    if (isFirst) roundedClasses = "rounded-l-full";
    if (isLast) roundedClasses = "rounded-r-full";
  }

  return (
    <button
      type="button"
      onClick={onTap}
      className={cn(
        "flex h-11 flex-1 cursor-pointer items-center justify-center px-4 transition-colors",
        selected ? "bg-teal-50" : "bg-transparent",
        borderColor,
        borderWidth,
        roundedClasses,
      )}
    >
      <span
        className={cn(
          textStyle.body,
          "truncate text-center",
          selected ? "text-teal-700" : "text-slate-900",
        )}
      >
        {label}
      </span>
    </button>
  );
}
