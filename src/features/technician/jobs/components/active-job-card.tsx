"use client"; // Client: live timer via useState/useEffect

import { useState, useEffect } from "react";
import Link from "next/link";
import { Clock, Flag } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";
import { AppInfoChip } from "@/shared/components/ui/app-info-chip";

import { motorSourceObjectsFromJobVehicle } from "../../repair-guide/lib/motor-catalog-id";
import { shopVehicleIdFromJobVehicle } from "../lib/shop-vehicle-id";
import type { TechJobListRecord, ActiveServiceTimer } from "../../types";

import { RepairGuideTrigger } from "../../repair-guide/components/repair-guide-trigger";
import { formatDuration } from "../lib/timer-utils";

// ── Types ────────────────────────────────────────────

interface ActiveJobCardProps {
  job: TechJobListRecord;
  activeTimer: ActiveServiceTimer;
}

// ── Component ────────────────────────────────────────

export const ActiveJobCard = ({ job, activeTimer }: ActiveJobCardProps) => {
  const t = useTranslations("techHome");
  const tJobs = useTranslations("techJobs");

  const activeFlags = job.services.filter(
    (s) => s.isTechFlag || s.isOfficeFlag,
  ).length;
  const vehicleName =
    job.vehicle?.name ?? `${job.vehicleYear ?? ""} Vehicle`;
  const shopVehicleId = shopVehicleIdFromJobVehicle(job.vehicle);

  const activeLog = activeTimer.timeLogs?.find((l) => l.isInProgress);
  const activeLogStart = activeLog?.start ?? null;
  const baseMinutes = activeTimer.totalTimeSpent ?? 0;
  const activeServiceTitle =
    activeLog?.title ??
    job.services.find((s) => s._id === activeLog?.workId || s.serviceId === activeLog?.workId)?.title ??
    null;

  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    let cancelled = false;
    let intervalId: ReturnType<typeof setInterval> | undefined;

    if (!activeLogStart) {
      const t = setTimeout(() => {
        if (!cancelled) setElapsed(Math.round(baseMinutes * 60_000));
      }, 0);
      return () => {
        cancelled = true;
        clearTimeout(t);
      };
    }

    const startMs = new Date(activeLogStart).getTime();
    const tick = () => {
      if (!cancelled) setElapsed(Math.max(0, Date.now() - startMs));
    };
    const boot = setTimeout(() => {
      if (cancelled) return;
      tick();
      intervalId = setInterval(tick, 1000);
    }, 0);

    return () => {
      cancelled = true;
      clearTimeout(boot);
      if (intervalId !== undefined) clearInterval(intervalId);
    };
  }, [activeLogStart, baseMinutes]);

  return (
    <div className="relative">
      <Link
        href={`/tech/jobs/${job._id}`}
        className={cn(
          "block rounded-lg border border-teal-700 bg-white p-4 shadow-sm transition-colors hover:border-teal-700",
          shopVehicleId && "pr-12",
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className={cn(textStyle.caption, "text-slate-500")}>
                #{job.code}
              </span>
              <span
                className={cn(
                  textStyle.captionMedium,
                  "inline-flex items-center rounded-lg px-2 py-0.5",
                )}
                style={{
                  backgroundColor: `${job.priority.color}20`,
                  color: job.priority.color,
                }}
              >
                {job.priority.name}
              </span>
            </div>
            <p className={cn(textStyle.h4, "mt-1 truncate text-slate-900")}>
              {vehicleName}
            </p>
            <p className={cn(textStyle.caption, "truncate text-slate-700")}>
              {job.customer.displayName}
            </p>
            {activeServiceTitle && (
              <p className={cn(textStyle.captionMedium, "mt-0.5 truncate text-teal-700")}>
                {activeServiceTitle}
              </p>
            )}
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <div className="flex flex-col items-end gap-0.5">
              <AppInfoChip
                label={t("trackingLive")}
                type="info"
                className="uppercase"
              />
              <div className="flex items-center gap-1.5 rounded-lg border border-amber-700 bg-amber-50 px-2.5 py-1">
                <Clock className="h-3.5 w-3.5 text-slate-900" />
                <span className={cn(textStyle.captionMedium, "text-slate-900")}>
                  {formatDuration(elapsed)}
                </span>
              </div>
            </div>
            <span className={cn(textStyle.caption, "text-slate-500")}>
              {tJobs("servicesCount", { count: job.services.length })}
            </span>
          </div>
        </div>

        {/* Enriched metadata row: SA, tags, parts status, flags */}
        <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-2">
          {job.serviceWriter?.name && (
            <span className={cn(textStyle.caption, "text-slate-500")}>
              SA: {job.serviceWriter.name}
            </span>
          )}
          {job.partsStatus && (
            <span
              className={cn(
                textStyle.captionMedium,
                "rounded-full px-2 py-0.5",
                job.partsStatus.toLowerCase().includes("deliver")
                  ? "bg-green-50 text-green-700"
                  : job.partsStatus.toLowerCase().includes("order")
                    ? "bg-blue-50 text-blue-700"
                    : "bg-amber-50 text-amber-600",
              )}
            >
              {job.partsStatus}
            </span>
          )}
          {job.tags?.map((tag) => (
            <span
              key={tag.name}
              className={cn(
                textStyle.captionMedium,
                "rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-slate-700",
              )}
            >
              {tag.name}
            </span>
          ))}
          {activeFlags > 0 && (
            <span className={cn(textStyle.caption, "flex items-center gap-1 text-amber-600")}>
              <Flag className="h-3 w-3" strokeWidth={1.5} />
              {tJobs("activeFlags", { count: activeFlags })}
            </span>
          )}
        </div>
      </Link>
      {shopVehicleId ? (
        <div className="absolute right-3 top-3">
          <RepairGuideTrigger
            shopVehicleId={shopVehicleId}
            vehicleDisplayName={vehicleName}
            extraMotorSources={motorSourceObjectsFromJobVehicle(job.vehicle)}
            estimateId={job._id}
            serviceTitle={activeServiceTitle ?? undefined}
          />
        </div>
      ) : null}
    </div>
  );
};
