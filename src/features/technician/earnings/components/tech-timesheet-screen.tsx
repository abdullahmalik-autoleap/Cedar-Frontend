"use client"; // Client: uses tech identity and attendance hooks

import { useState } from "react";
import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";
import { AppButton } from "@/shared/components/ui/app-button";

import { useDetailedAttendanceLogs, useAttendanceLogStats } from "../../clock/hooks/use-attendance-logs";
import { useTechIdentity } from "../../shared/hooks/use-tech-identity";

import { AttendanceLogStats } from "../../clock/components/attendance-log-stats";
import { AttendanceLogTable } from "../../clock/components/attendance-log-table";
import { ClockWidget } from "../../clock/components/clock-widget";

// ── Types ────────────────────────────────────────────

type DatePreset = "today" | "yesterday" | "thisWeek";

// ── Helpers ──────────────────────────────────────────

function getDateRange(preset: DatePreset): { start: string; end: string } {
  const now = new Date();
  const fmt = (d: Date) => d.toISOString().slice(0, 10);

  switch (preset) {
    case "today":
      return { start: fmt(now), end: fmt(now) };
    case "yesterday": {
      const y = new Date(now);
      y.setDate(y.getDate() - 1);
      return { start: fmt(y), end: fmt(y) };
    }
    case "thisWeek": {
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay() + 1);
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      return { start: fmt(startOfWeek), end: fmt(endOfWeek) };
    }
  }
}

// ── Component ────────────────────────────────────────

export const TechTimesheetScreen = () => {
  const t = useTranslations("techTimesheet");
  const tHome = useTranslations("techHome");
  const { techId, isLoading: identityLoading } = useTechIdentity();
  const [preset, setPreset] = useState<DatePreset>("today");
  const { start, end } = getDateRange(preset);

  const logsQuery = useDetailedAttendanceLogs(techId, start, end);
  const statsQuery = useAttendanceLogStats(techId, start, end);

  if (identityLoading || !techId) {
    return (
      <div className="flex justify-center py-16">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-teal-700" />
      </div>
    );
  }

  const presets: { key: DatePreset; label: string }[] = [
    { key: "today", label: t("today") },
    { key: "yesterday", label: t("yesterday") },
    { key: "thisWeek", label: t("thisWeek") },
  ];

  return (
    <div className="space-y-6 px-4 py-4">
      <h1 className={cn(textStyle.h3, "text-slate-900")}>
        {tHome("timesheet")}
      </h1>

      <ClockWidget techId={techId} alwaysExpanded />

      {/* Date range presets */}
      <div className="flex gap-2">
        {presets.map(({ key, label }) => (
          <AppButton
            key={key}
            text={label}
            onPress={() => setPreset(key)}
            buttonStyle="primary"
            buttonType={preset === key ? "filled" : "ghost"}
            height={36}
          />
        ))}
      </div>

      {/* Stats summary */}
      <AttendanceLogStats
        totalHoursWorked={statsQuery.data?.totalHoursWorked ?? 0}
        totalHoursClocked={statsQuery.data?.totalHoursClocked ?? 0}
        idleTime={statsQuery.data?.idleTime ?? 0}
        isLoading={statsQuery.isLoading}
      />

      {/* Detailed time entries */}
      <div>
        <h2 className={cn(textStyle.label, "mb-3 text-slate-900")}>
          {t("attendanceLogs")}
        </h2>
        <AttendanceLogTable
          records={logsQuery.data?.records ?? []}
          isLoading={logsQuery.isLoading}
          isError={logsQuery.isError}
          onRetry={() => logsQuery.refetch()}
        />
      </div>
    </div>
  );
};
