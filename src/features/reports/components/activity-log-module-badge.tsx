"use client";

import { cn } from "@/shared/lib/cn";

import type { ActivityLogRecord } from "../types/api-report-types";

interface ActivityLogModuleBadgeProps {
  moduleName: ActivityLogRecord["moduleName"];
  className?: string;
}

interface ModuleBadgeConfig {
  label: string;
  dotClassName: string;
  badgeClassName: string;
}

const MODULE_BADGE_CONFIG: Record<string, ModuleBadgeConfig> = {
  calendar: {
    label: "Appointment",
    dotClassName: "bg-teal-500 dark:bg-teal-400",
    badgeClassName: "bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300",
  },
  order: {
    label: "Repair Order",
    dotClassName: "bg-amber-500 dark:bg-amber-400",
    badgeClassName: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  },
  user: {
    label: "User",
    dotClassName: "bg-slate-500 dark:bg-slate-400",
    badgeClassName: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
  },
  inventory: {
    label: "Inventory",
    dotClassName: "bg-blue-500 dark:bg-blue-400",
    badgeClassName: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  },
  payment: {
    label: "Payment",
    dotClassName: "bg-emerald-500 dark:bg-emerald-400",
    badgeClassName: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  },
};

const DEFAULT_MODULE_BADGE_CONFIG: ModuleBadgeConfig = {
  label: "Other",
  dotClassName: "bg-gray-400 dark:bg-gray-500",
  badgeClassName: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
};

export const getActivityLogModuleBadgeConfig = (
  moduleName: ActivityLogRecord["moduleName"]
): ModuleBadgeConfig => {
  if (!moduleName) return DEFAULT_MODULE_BADGE_CONFIG;
  return MODULE_BADGE_CONFIG[moduleName.toLowerCase()] ?? {
    ...DEFAULT_MODULE_BADGE_CONFIG,
    label: moduleName,
  };
};

export const ActivityLogModuleBadge = ({ moduleName, className }: ActivityLogModuleBadgeProps) => {
  const config = getActivityLogModuleBadgeConfig(moduleName);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[11px] font-medium",
        config.badgeClassName,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", config.dotClassName)} aria-hidden />
      {config.label}
    </span>
  );
};
