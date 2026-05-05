"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import { useTodaysSchedule } from "../hooks/use-todays-schedule";

const formatTime = (value: string, locale: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "--:--";
  return date.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" });
};

export const TodaysSchedule = () => {
  const t = useTranslations("commandCenter");
  const locale = useLocale();
  const router = useRouter();
  const { schedule, techNameMap, pendingRequests, isLoading } = useTodaysSchedule();

  if (isLoading) {
    return (
      <section className="rounded-lg border border-slate-200 bg-white p-4 dark:border-[#243044] dark:bg-[#111827]">
        <div className="h-4 w-32 animate-pulse rounded bg-slate-200 dark:bg-[#1A2234]" />
      </section>
    );
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 dark:border-[#243044] dark:bg-[#111827]">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">{t("schedule.heading")}</h2>
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-100 px-1.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-300">
            {schedule.upcoming.length}
          </span>
        </div>
        <Link className="text-xs font-semibold text-teal-700 hover:brightness-90 dark:text-teal-400" href="/calendar">
          {t("schedule.viewCalendar")}
        </Link>
      </div>

      {pendingRequests.length > 0 ? (
        <div className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-[rgba(217,119,6,0.3)] dark:bg-[rgba(217,119,6,0.15)] dark:text-amber-300">
          {t("schedule.pendingRequests", { count: pendingRequests.length })}
        </div>
      ) : null}

      {schedule.upcoming.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">{t("schedule.empty")}</p>
      ) : (
        <div className="max-h-[300px] space-y-1.5 overflow-y-auto pr-1">
          {schedule.upcoming.map((appointment) => {
            const primaryTechId = appointment.techs?.[0]?.techId;
            const techDisplay =
              (primaryTechId && techNameMap.get(primaryTechId)) ||
              appointment.techs?.[0]?.techName ||
              t("schedule.unassigned");

            return (
              <div
                className="grid cursor-pointer grid-cols-[78px_1fr_auto] items-center gap-2 rounded-md bg-slate-50 px-2 py-1.5 transition-colors hover:bg-slate-100 dark:bg-[#1A2234] dark:hover:bg-[#243044]"
                key={appointment._id}
                role="button"
                tabIndex={0}
                onClick={() => router.push(`/calendar?appointmentId=${appointment._id}`)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    router.push(`/calendar?appointmentId=${appointment._id}`);
                  }
                }}
              >
                <span className={cn(textStyle.captionMedium, "font-mono text-slate-700 dark:text-slate-300")}>
                  {formatTime(appointment.startDateTime || appointment.start, locale)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                    {appointment.customer?.displayName || appointment.title}
                  </p>
                  <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {appointment.vehicle?.name || appointment.title}
                  </p>
                </div>
                <span className="rounded-full bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-[#243044] dark:text-slate-300">
                  {techDisplay}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
