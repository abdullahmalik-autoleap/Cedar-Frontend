"use client"; // Client: interactive card with click navigation

import Link from "next/link";
import { Flag } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";
import { AppInfoChip } from "@/shared/components/ui/app-info-chip";

import { motorSourceObjectsFromJobVehicle } from "../../repair-guide/lib/motor-catalog-id";
import { shopVehicleIdFromJobVehicle } from "../lib/shop-vehicle-id";
import type { TechJobListRecord } from "../../types";

import { RepairGuideTrigger } from "../../repair-guide/components/repair-guide-trigger";

// ── Types ────────────────────────────────────────────

interface PausedJobCardProps {
  job: TechJobListRecord;
}

// ── Component ────────────────────────────────────────

export const PausedJobCard = ({ job }: PausedJobCardProps) => {
  const t = useTranslations("techHome");
  const tJobs = useTranslations("techJobs");

  const activeFlags = job.services.filter(
    (s) => s.isTechFlag || s.isOfficeFlag,
  ).length;
  const vehicleName =
    job.vehicle?.name ?? `${job.vehicleYear ?? ""} Vehicle`;
  const shopVehicleId = shopVehicleIdFromJobVehicle(job.vehicle);

  return (
    <div className="relative">
      <Link
        href={`/tech/jobs/${job._id}`}
        className={cn(
          "block rounded-lg border border-amber-300 bg-white p-4 shadow-sm transition-colors hover:border-amber-500",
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
                  "inline-flex items-center rounded-full px-2 py-0.5",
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
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <AppInfoChip
              label={t("pausedService")}
              type="warning"
              showDot
            />
            <span className={cn(textStyle.caption, "text-slate-500")}>
              {tJobs("servicesCount", { count: job.services.length })}
            </span>
          </div>
        </div>

        {activeFlags > 0 && (
          <div className="mt-2 flex items-center gap-3 border-t border-slate-200 pt-2">
            <span className={cn(textStyle.caption, "flex items-center gap-1 text-amber-600")}>
              <Flag className="h-3 w-3" strokeWidth={1.5} />
              {tJobs("activeFlags", { count: activeFlags })}
            </span>
          </div>
        )}
      </Link>
      {shopVehicleId ? (
        <div className="absolute right-3 top-3">
          <RepairGuideTrigger
            shopVehicleId={shopVehicleId}
            vehicleDisplayName={vehicleName}
            extraMotorSources={motorSourceObjectsFromJobVehicle(job.vehicle)}
            estimateId={job._id}
          />
        </div>
      ) : null}
    </div>
  );
};
