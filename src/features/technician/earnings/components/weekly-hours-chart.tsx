"use client"; // Client: renders dynamic bar chart from attendance data

import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import type { WeeklyAttendanceResponse } from "../../types";

// ── Constants ────────────────────────────────────────

const WEEK_DAYS = [
  { key: "Mon", dow: 2, label: "M" },
  { key: "Tue", dow: 3, label: "T" },
  { key: "Wed", dow: 4, label: "W" },
  { key: "Thu", dow: 5, label: "T" },
  { key: "Fri", dow: 6, label: "F" },
  { key: "Sat", dow: 7, label: "S" },
  { key: "Sun", dow: 1, label: "S" },
] as const;

const MAX_BAR_HEIGHT = 40;

// ── Types ────────────────────────────────────────────

interface WeeklyHoursChartProps {
  attendance: WeeklyAttendanceResponse | undefined;
}

// ── Component ────────────────────────────────────────

export const WeeklyHoursChart = ({ attendance }: WeeklyHoursChartProps) => {
  const t = useTranslations("techHome");

  const hoursMap = new Map<number, number>();
  attendance?.records?.forEach((rec) => {
    rec.timesheetsPerDay?.forEach((ts) => {
      if (ts.clockedHours > 0) hoursMap.set(ts.dayOfWeek, ts.clockedHours);
    });
  });
  const maxHours = Math.max(1, ...hoursMap.values());
  const totalWeeklyHours = [...hoursMap.values()].reduce((a, b) => a + b, 0);

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="mb-2 flex items-baseline justify-between">
        <p
          className={cn(
            textStyle.captionMedium,
            "uppercase tracking-wider text-slate-500",
          )}
        >
          {t("weeklyHours")}
        </p>
        {totalWeeklyHours > 0 && (
          <p
            className={cn(
              textStyle.captionMedium,
              "font-semibold text-slate-700",
            )}
          >
            {t("totalHours", { hours: totalWeeklyHours.toFixed(1) })}
          </p>
        )}
      </div>
      <div className="flex items-end gap-1">
        {WEEK_DAYS.map(({ key, dow, label }) => {
          const hours = hoursMap.get(dow) ?? 0;
          const barH =
            hours > 0 ? Math.max(4, (hours / maxHours) * MAX_BAR_HEIGHT) : 0;
          return (
            <div key={key} className="flex flex-1 flex-col items-center gap-1">
              {hours > 0 && (
                <span
                  className={cn(textStyle.captionMedium, "text-slate-500")}
                >
                  {hours.toFixed(1)}
                </span>
              )}
              <div
                className="w-full rounded-t transition-all"
                style={{ height: barH }}
              >
                <div
                  className={cn(
                    "h-full w-full rounded-t",
                    hours > 0 ? "bg-teal-700" : "bg-slate-50",
                  )}
                  style={{ minHeight: hours > 0 ? undefined : 4 }}
                />
              </div>
              <span
                className={cn(
                  textStyle.captionMedium,
                  hours > 0 ? "text-teal-700" : "text-slate-400",
                )}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
