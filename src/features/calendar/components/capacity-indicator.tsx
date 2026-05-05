"use client";

import { capacityColor } from "@/features/calendar/lib/timeline-utils";

interface CapacityIndicatorProps {
  percentage: number;
  appointmentCount: number;
}

const COLOR_MAP = {
  green: {
    bar: "bg-emerald-500 dark:bg-emerald-400",
    track: "bg-emerald-100 dark:bg-emerald-900/30",
    text: "text-emerald-700 dark:text-emerald-400",
  },
  amber: {
    bar: "bg-amber-500 dark:bg-amber-400",
    track: "bg-amber-100 dark:bg-amber-900/30",
    text: "text-amber-700 dark:text-amber-400",
  },
  red: {
    bar: "bg-red-500 dark:bg-red-400",
    track: "bg-red-100 dark:bg-red-900/30",
    text: "text-red-700 dark:text-red-400",
  },
};

export function CapacityIndicator({ percentage, appointmentCount }: CapacityIndicatorProps) {
  const color = capacityColor(percentage);
  const colors = COLOR_MAP[color];

  return (
    <div className="flex items-center gap-2 px-1">
      <div className={`flex-1 h-1.5 rounded-full ${colors.track} overflow-hidden`}>
        <div
          className={`h-full rounded-full ${colors.bar} transition-all duration-500`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
      <span className={`text-[10px] font-semibold tabular-nums ${colors.text}`}>
        {appointmentCount}
      </span>
    </div>
  );
}
