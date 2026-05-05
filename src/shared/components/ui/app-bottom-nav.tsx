"use client";

import type { ReactNode } from "react";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import { AppBadge } from "./app-badge";

// ── Types ────────────────────────────────────────────

interface AppBottomNavItem {
  icon: ReactNode;
  activeIcon: ReactNode;
  label: string;
  badgeCount?: number;
}

interface AppBottomNavProps {
  items: AppBottomNavItem[];
  currentIndex: number;
  onTap: (index: number) => void;
  className?: string;
}

// ── Component ────────────────────────────────────────

export const AppBottomNav = ({
  items,
  currentIndex,
  onTap,
  className,
}: AppBottomNavProps) => {
  return (
    <nav
      className={cn(
        "flex h-[78px] border-t border-slate-200 bg-white shadow-xs",
        className,
      )}
    >
      {items.map((item, i) => {
        const isSelected = i === currentIndex;
        const showBadge = (item.badgeCount ?? 0) > 0 && !isSelected;

        return (
          <button
            key={item.label}
            type="button"
            onClick={() => onTap(i)}
            className="flex flex-1 cursor-pointer flex-col items-center justify-center gap-1.5"
          >
            <div className="relative flex h-8 w-[58px] items-center justify-center">
              {isSelected && (
                <div className="absolute inset-0 rounded-full bg-teal-700/15 border-[0.25px] border-teal-700/25" />
              )}
              <div className="relative h-6 w-6">
                {isSelected ? item.activeIcon : item.icon}
              </div>
              {showBadge && (
                <div className="absolute -top-0.5 right-3">
                  <AppBadge
                    count={item.badgeCount! > 99 ? "99+" : String(item.badgeCount)}
                  />
                </div>
              )}
            </div>
            <span
              className={cn(
                textStyle.captionMedium,
                "truncate",
                isSelected ? "text-teal-700" : "text-slate-700",
              )}
            >
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};

export type { AppBottomNavItem };
