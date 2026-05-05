"use client"; // Client: renders dynamic stats from hook data

import { Clock, Hammer, Moon } from "lucide-react";
import { useTranslations } from "next-intl";

import { formatHoursDecimal } from "../../jobs/lib/timer-utils";

// ── Types ────────────────────────────────────────────

interface AttendanceLogStatsProps {
  totalHoursWorked: number;
  totalHoursClocked: number;
  idleTime: number;
  isLoading: boolean;
}

// ── Component ────────────────────────────────────────

export const AttendanceLogStats = ({
  totalHoursWorked,
  totalHoursClocked,
  idleTime,
  isLoading,
}: AttendanceLogStatsProps) => {
  const t = useTranslations("techTimesheet");

  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-20 animate-pulse rounded-lg bg-slate-50"
          />
        ))}
      </div>
    );
  }

  const stats = [
    {
      label: t("hoursWorked"),
      value: formatHoursDecimal(totalHoursWorked),
      icon: Hammer,
      color: "text-teal-700",
      bg: "bg-teal-50",
    },
    {
      label: t("hoursClocked"),
      value: formatHoursDecimal(totalHoursClocked),
      icon: Clock,
      color: "text-blue-700",
      bg: "bg-blue-50",
    },
    {
      label: t("idleTime"),
      value: formatHoursDecimal(idleTime),
      icon: Moon,
      color: "text-amber-700",
      bg: "bg-amber-50",
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-3">
      {stats.map(({ label, value, icon: Icon, color, bg }) => (
        <div
          key={label}
          className={`flex flex-col items-center gap-1 rounded-lg ${bg} p-3`}
        >
          <Icon className={`h-5 w-5 ${color}`} />
          <span className="text-lg font-bold text-slate-900">
            {value}
          </span>
          <span className="text-xs font-medium text-slate-700">
            {label}
          </span>
        </div>
      ))}
    </div>
  );
};
