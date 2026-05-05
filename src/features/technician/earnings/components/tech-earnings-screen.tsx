"use client"; // Client: uses tech identity and attendance/commission hooks

import { useState } from "react";
import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";
import { AppButton } from "@/shared/components/ui/app-button";

import {
  useDetailedAttendanceLogs,
  useAttendanceLogStats,
} from "../../clock/hooks/use-attendance-logs";
import {
  useClockStatus,
  useWeeklyAttendance,
  isClockedIn,
  getClockInStart,
} from "../../clock/hooks/use-clock-status";
import { useTechCommissions } from "../hooks/use-tech-commissions";
import { useTechIdentity } from "../../shared/hooks/use-tech-identity";

import { AttendanceLogStats } from "../../clock/components/attendance-log-stats";
import { AttendanceLogTable } from "../../clock/components/attendance-log-table";
import { WeeklyHoursChart } from "./weekly-hours-chart";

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

function getWeekRange() {
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay() + 1);
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);
  return {
    start: startOfWeek.toISOString().slice(0, 10),
    end: endOfWeek.toISOString().slice(0, 10),
  };
}

// ── Component ────────────────────────────────────────

export const TechEarningsScreen = () => {
  const t = useTranslations("techEarnings");
  const tTs = useTranslations("techTimesheet");
  const tComm = useTranslations("techCommissions");
  const { techId, isLoading: identityLoading } = useTechIdentity();
  const [preset, setPreset] = useState<DatePreset>("today");
  const { start, end } = getDateRange(preset);

  const { data: clockData } = useClockStatus();
  const clockedIn = isClockedIn(clockData);
  const clockInStart = getClockInStart(clockData);

  const weekRange = getWeekRange();
  const { data: attendance } = useWeeklyAttendance(
    techId ?? "",
    weekRange.start,
    weekRange.end,
  );

  const logsQuery = useDetailedAttendanceLogs(techId, start, end);
  const statsQuery = useAttendanceLogStats(techId, start, end);

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const commQuery = useTechCommissions(
    1,
    10,
    thirtyDaysAgo.toISOString().slice(0, 10),
    new Date().toISOString().slice(0, 10),
  );

  if (identityLoading || !techId) {
    return (
      <div className="flex justify-center py-16">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-teal-700" />
      </div>
    );
  }

  const presets: { key: DatePreset; label: string }[] = [
    { key: "today", label: tTs("today") },
    { key: "yesterday", label: tTs("yesterday") },
    { key: "thisWeek", label: tTs("thisWeek") },
  ];

  const commissions = commQuery.data?.commissionResponse ?? [];
  const totalCommission = commissions.reduce((sum, c) => {
    const amount =
      typeof c === "object" && c !== null && "amount" in c
        ? Number((c as Record<string, unknown>).amount) || 0
        : 0;
    return sum + amount;
  }, 0);

  return (
    <div className="space-y-6 px-4 py-4">
      <h1 className={cn(textStyle.h3, "text-slate-900")}>{t("title")}</h1>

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

      {/* Hours summary stats */}
      <AttendanceLogStats
        totalHoursWorked={statsQuery.data?.totalHoursWorked ?? 0}
        totalHoursClocked={statsQuery.data?.totalHoursClocked ?? 0}
        idleTime={statsQuery.data?.idleTime ?? 0}
        isLoading={statsQuery.isLoading}
      />

      {/* Weekly hours chart (moved from home ShiftCard) */}
      <WeeklyHoursChart attendance={attendance} />

      {/* Commissions summary */}
      <section>
        <h2 className={cn(textStyle.label, "mb-3 text-slate-900")}>
          {tComm("title")}
        </h2>
        {commQuery.isLoading ? (
          <div className="h-16 animate-pulse rounded-lg bg-slate-50" />
        ) : commissions.length === 0 ? (
          <p className={cn(textStyle.caption, "text-slate-400")}>
            {tComm("noCommissions")}
          </p>
        ) : (
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="flex items-baseline justify-between">
              <p className={cn(textStyle.caption, "text-slate-700")}>
                {t("last30Days")}
              </p>
              <p className={cn(textStyle.h4, "font-mono text-slate-900")}>
                ${totalCommission.toFixed(2)}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Detailed attendance log */}
      <section>
        <h2 className={cn(textStyle.label, "mb-3 text-slate-900")}>
          {tTs("attendanceLogs")}
        </h2>
        <AttendanceLogTable
          records={logsQuery.data?.records ?? []}
          isLoading={logsQuery.isLoading}
          isError={logsQuery.isError}
          onRetry={() => logsQuery.refetch()}
        />
      </section>
    </div>
  );
};
