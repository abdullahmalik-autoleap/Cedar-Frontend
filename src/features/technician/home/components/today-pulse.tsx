"use client"; // Client: uses hooks for live shift + job counts

import { useEffect, useState } from "react";
import Link from "next/link";
import { Briefcase, Clock, Hammer } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import {
  useClockStatus,
  useActiveServiceTimer,
  isClockedIn,
  getClockInStart,
} from "../../clock/hooks/use-clock-status";
import { useTechJobs } from "../../jobs/hooks/use-tech-jobs";
import { formatDuration, formatHoursDecimal } from "../../jobs/lib/timer-utils";

// ── Component ────────────────────────────────────────

export const TodayPulse = () => {
  const t = useTranslations("techHome");
  const { data: clockData } = useClockStatus();
  const { data: activeService } = useActiveServiceTimer();
  const { data: assignedJobs } = useTechJobs("assigned", 1, 50);
  const { data: completedJobs } = useTechJobs("completed", 1, 50);

  const clockedIn = isClockedIn(clockData);
  const clockInStart = getClockInStart(clockData);

  const [clockElapsed, setClockElapsed] = useState(0);
  useEffect(() => {
    if (!clockedIn || !clockInStart) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset when clocked out
      setClockElapsed(0);
      return;
    }
    const startMs = new Date(clockInStart).getTime();
    const tick = () => setClockElapsed(Math.max(0, Date.now() - startMs));
    tick();
    const interval = setInterval(tick, 60_000);
    return () => clearInterval(interval);
  }, [clockedIn, clockInStart]);

  const totalBillable = activeService?.totalTimeSpent ?? 0;
  const assignedCount = assignedJobs?.records?.length ?? 0;
  const completedCount = completedJobs?.records?.length ?? 0;

  if (!clockedIn) return null;

  const stats = [
    {
      icon: Clock,
      label: t("shiftHours"),
      value: formatDuration(clockElapsed),
      color: "text-teal-700",
      bg: "bg-teal-50",
    },
    {
      icon: Hammer,
      label: t("billableHours"),
      value: formatHoursDecimal(totalBillable / 60),
      color: "text-blue-700",
      bg: "bg-blue-50",
    },
    {
      icon: Briefcase,
      label: t("jobsDone"),
      value: `${completedCount}/${completedCount + assignedCount}`,
      color: "text-slate-700",
      bg: "bg-slate-50",
    },
  ];

  return (
    <Link href="/tech/earnings" className="block">
      <div className="grid grid-cols-3 gap-2">
        {stats.map(({ icon: Icon, label, value, color, bg }) => (
          <div
            key={label}
            className={cn("flex flex-col items-center gap-1 rounded-lg p-3", bg)}
          >
            <Icon className={cn("h-4 w-4", color)} strokeWidth={1.5} />
            <span className={cn(textStyle.h4, "tabular-nums text-slate-900")}>
              {value}
            </span>
            <span className={cn(textStyle.caption, "text-center text-slate-500")}>
              {label}
            </span>
          </div>
        ))}
      </div>
    </Link>
  );
};
