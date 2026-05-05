"use client"; // Client: interactive card with click navigation

import Link from "next/link";
import { ChevronRight, Pause } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import type { TechJobListRecord } from "../../types";

// ── Types ────────────────────────────────────────────

interface JobCardProps {
  job: TechJobListRecord;
  isPaused?: boolean;
}

// ── Helpers ──────────────────────────────────────────

function getVehicleInfo(job: TechJobListRecord) {
  const v = job.vehicle;
  const vObj = v && typeof v.vehicleId === "object" ? v.vehicleId : null;
  const vehicleName = v?.name ?? `${job.vehicleYear ?? ""} Vehicle`;
  const plateNumber = vObj?.licensePlateNo ?? "";
  const vin = vObj?.VIN ?? "";
  return { vehicleName, plateNumber, vin };
}

function getPriorityColors(color: string) {
  const lc = color.toLowerCase();
  if (lc.includes("d40c") || lc.includes("ff0000") || lc.includes("red")) {
    return { fg: "text-red-700", bg: "bg-red-50", border: "border-red-700" };
  }
  if (lc.includes("e0a4") || lc.includes("fca3") || lc.includes("orange") || lc.includes("amber")) {
    return { fg: "text-amber-600", bg: "bg-amber-50", border: "border-amber-600" };
  }
  if (lc.includes("1576") || lc.includes("blue")) {
    return { fg: "text-blue-700", bg: "bg-blue-50", border: "border-blue-700" };
  }
  return { fg: "text-slate-700", bg: "bg-slate-50", border: "border-slate-300" };
}

function isDefaultGrey(color: string): boolean {
  const lc = color.toLowerCase().replace(/[^a-f0-9]/g, "");
  const greys = ["808080", "999999", "aaaaaa", "bbbbbb", "cccccc", "dddddd", "c0c0c0", "d3d3d3", "a9a9a9", "bebebe", "9e9e9e", "bdbdbd", "757575", "616161", "grey", "gray"];
  return greys.some((g) => lc.includes(g)) || lc === "";
}

// ── Component ────────────────────────────────────────

export const JobCard = ({ job, isPaused = false }: JobCardProps) => {
  const t = useTranslations("techJobs");
  const tHome = useTranslations("techHome");
  const { vehicleName, plateNumber, vin } = getVehicleInfo(job);
  const priority = getPriorityColors(job.priority.color);
  const showPriority =
    !isDefaultGrey(job.priority.color) &&
    job.priority.name.toLowerCase() !== "medium";

  return (
    <Link
      href={`/tech/jobs/${job._id}`}
      className={cn(
        "block rounded-lg border bg-white p-4 shadow-sm transition-colors hover:border-slate-300",
        isPaused ? "border-amber-300 hover:border-amber-400" : "border-slate-200",
      )}
    >
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className={cn(textStyle.h4, "truncate text-slate-900")}>
              {vehicleName}
            </p>
            {isPaused && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-600">
                <Pause className="h-3 w-3" />
                {tHome("pausedService")}
              </span>
            )}
          </div>
          <div className="mt-0.5">
            <span className={cn(textStyle.label, "text-slate-700")}>
              {[plateNumber, vin].filter(Boolean).join(" \u2022 ")}
            </span>
          </div>
          <p className={cn(textStyle.captionMedium, "mt-1 text-slate-400")}>
            {job.customer.displayName}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {showPriority && (
            <span
              className={cn(
                "inline-flex items-center rounded border px-1 py-1",
                textStyle.captionMedium,
                priority.fg,
                priority.bg,
                priority.border,
              )}
            >
              {job.priority.name}
            </span>
          )}
          <ChevronRight className="h-4 w-4 text-slate-400" strokeWidth={1.5} />
        </div>
      </div>

      {/* Enriched metadata: SA, parts status, tags, estimated hours */}
      {(job.serviceWriter?.name || job.partsStatus || job.tags?.length || job.estimatedHours) && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2">
          {job.serviceWriter?.name && (
            <span className={cn(textStyle.caption, "text-slate-500")}>
              SA: {job.serviceWriter.name}
            </span>
          )}
          {job.estimatedHours != null && job.estimatedHours > 0 && (
            <span className={cn(textStyle.captionMedium, "rounded-full bg-slate-50 px-2 py-0.5 text-slate-600")}>
              {job.estimatedHours.toFixed(1)}h est.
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
              className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600"
            >
              {tag.name}
            </span>
          ))}
        </div>
      )}

      {/* Service count */}
      <div className="mt-2 flex items-center justify-between">
        <span className={cn(textStyle.caption, "text-slate-500")}>
          {t("servicesCount", { count: job.services.length })}
        </span>
      </div>
    </Link>
  );
};
