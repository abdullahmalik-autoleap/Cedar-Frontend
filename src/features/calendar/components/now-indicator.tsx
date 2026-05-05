"use client";

import { useState, useEffect } from "react";

interface NowIndicatorProps {
  dayStartHour: number;
  dayEndHour: number;
}

export function NowIndicator({ dayStartHour, dayEndHour }: NowIndicatorProps) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(interval);
  }, []);

  const totalMinutes = (dayEndHour - dayStartHour) * 60;
  const currentMinutes = (now.getHours() - dayStartHour) * 60 + now.getMinutes();
  const pct = (currentMinutes / totalMinutes) * 100;

  if (pct < 0 || pct > 100) return null;

  return (
    <div
      className="absolute left-0 right-0 z-30 pointer-events-none"
      style={{ top: `${pct}%` }}
    >
      <div className="relative flex items-center">
        <div className="w-2 h-2 rounded-full bg-red-500 dark:bg-red-400 -ml-1 shrink-0" />
        <div className="flex-1 h-px bg-red-500 dark:bg-red-400" />
      </div>
    </div>
  );
}
