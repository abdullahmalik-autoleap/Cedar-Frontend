"use client"; // Client: uses tech identity hook for tech home

import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import { useTechIdentity } from "../../shared/hooks/use-tech-identity";

import { ShiftCard } from "../../clock/components/shift-card";
import { TechJobsSnapshot } from "../../jobs/components/tech-jobs-snapshot";
import { TodayAppointments } from "./today-appointments";
import { TodayPulse } from "./today-pulse";
import { WorkInProgressSection } from "../../jobs/components/work-in-progress-section";

function getGreeting(hour: number): "morning" | "afternoon" | "evening" {
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}

export const TechHomeScreen = () => {
  const t = useTranslations("techHome");
  const { techId, employee, isLoading } = useTechIdentity();

  if (isLoading || !techId) {
    return (
      <div className="flex justify-center py-16">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-teal-700" />
      </div>
    );
  }

  const now = new Date();
  const greeting = getGreeting(now.getHours());
  const firstName = employee?.firstName ?? "";
  const dateStr = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="flex flex-col gap-6 px-4 py-4">
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h1 className={cn(textStyle.h4, "text-slate-900")}>
          {firstName ? t(`greeting_${greeting}`, { name: firstName }) : t("title")}
        </h1>
        <span className={cn(textStyle.caption, "text-slate-500")}>{dateStr}</span>
      </div>

      {/* Zone 1: Clock-In Hero */}
      <ShiftCard techId={techId} />

      {/* Zone 2: Active Work (conditional -- only renders when working) */}
      <WorkInProgressSection />

      {/* Zone 3: My Queue (unified paused + queued jobs) */}
      <TechJobsSnapshot />

      {/* Zone 4: Today's Pulse (shift hours, billable, jobs done) */}
      <TodayPulse />

      {/* Zone 5: Today's Appointments */}
      <TodayAppointments techId={techId} />
    </div>
  );
};
