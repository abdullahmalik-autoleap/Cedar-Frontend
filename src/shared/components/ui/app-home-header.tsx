"use client";

import { Bell } from "lucide-react";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import { AppAvatarMenu } from "./app-avatar-menu";

// ── Types ────────────────────────────────────────────

interface AppHomeHeaderProps {
  title: string;
  initials: string;
  clockedIn: boolean;
  onClockToggle: () => void;
  onLogout: () => void;
  className?: string;
}

// ── Component ────────────────────────────────────────

export const AppHomeHeader = ({
  title,
  initials,
  clockedIn,
  onClockToggle,
  onLogout,
  className,
}: AppHomeHeaderProps) => {
  return (
    <div className={cn("flex items-center px-4 pb-4 pt-6", className)}>
      <AppAvatarMenu
        initials={initials}
        clockedIn={clockedIn}
        onClockToggle={onClockToggle}
        onLogout={onLogout}
      />

      <span
        className={cn(
          textStyle.h3,
          "flex-1 text-center text-slate-900",
        )}
      >
        {title}
      </span>

      <button
        type="button"
        className="flex h-9 w-9 items-center justify-center"
        aria-label="Notifications"
      >
        <Bell className="h-6 w-6 text-slate-900" />
      </button>
    </div>
  );
};
