"use client"; // Client: interactive service card with timer + navigation + vehicle info gate

import { useMemo, useCallback } from "react";
import { ChevronRight, Wrench } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import { ServiceWorkAction } from "../hooks/use-service-timer";
import { useVehicleInfoGate } from "../hooks/use-vehicle-info-gate";
import type { ServiceOwnership } from "../lib/service-ownership";
import type { TechJobService } from "../../types";

import { ServiceTimer } from "./service-timer";
import { TechAvatarStack, buildTechAvatarList } from "./tech-avatar-stack";
import { VehicleInfoSheet } from "./vehicle-info-sheet";

// ── Types ────────────────────────────────────────────

interface ServiceCardProps {
  service: TechJobService;
  estimateId: string;
  ownership: ServiceOwnership;
}

// ── Component ────────────────────────────────────────

const START_LIKE_ACTIONS = new Set<ServiceWorkAction>([
  ServiceWorkAction.START,
  ServiceWorkAction.RESUME,
  ServiceWorkAction.RESTART,
]);

export const ServiceCard = ({
  service,
  estimateId,
  ownership,
}: ServiceCardProps) => {
  const t = useTranslations("techJobDetail");
  const router = useRouter();

  const detailHref = `/tech/jobs/${estimateId}/service/${service.serviceId ?? service._id}`;
  const hasFlagRaised = service.isOfficeFlag || service.isTechFlag;
  const isMuted = ownership === "other";
  const showTimerArea = ownership !== "other";

  const avatarTechs = useMemo(
    () => buildTechAvatarList(service.tech, service.hTechOne, service.hTechTwo),
    [service.tech, service.hTechOne, service.hTechTwo],
  );

  const handleActionSuccess = useCallback(
    (action: ServiceWorkAction) => {
      if (START_LIKE_ACTIONS.has(action)) {
        router.push(detailHref);
      }
    },
    [router, detailHref],
  );

  const gate = useVehicleInfoGate(estimateId);

  return (
    <div className={cn(
      "rounded-lg border bg-white shadow-sm",
      isMuted ? "border-slate-100" : "border-slate-200",
    )}>
      <Link href={detailHref} className={cn("block px-4 pt-3", showTimerArea ? "pb-2" : "pb-3")}>
        {/* Title row + avatar circles */}
        <div className="flex items-center gap-1">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center">
            <Wrench className={cn("h-5 w-5", isMuted ? "text-slate-300" : "text-slate-500")} />
          </div>
          <span className={cn(textStyle.body, "flex-1 truncate", isMuted ? "text-slate-500" : "text-slate-900")}>
            {service.title}
          </span>
          <TechAvatarStack
            techs={avatarTechs}
            unassigned={ownership === "unassigned"}
          />
          <ChevronRight className="ml-1 h-4 w-4 shrink-0 text-slate-400" strokeWidth={1.5} />
        </div>

        {/* Status tags */}
        <div className="ml-2 mt-1 flex flex-wrap items-center gap-1.5">
          {service.serviceAuthHistory?.some((e) => e.status === "approved") ? (
            <span className={cn(textStyle.captionMedium, "inline-flex items-center rounded border border-slate-200 px-1 py-px text-slate-500")}>
              {t("authorized")}
            </span>
          ) : (
            <span className={cn(textStyle.captionMedium, "inline-flex items-center rounded border border-amber-600 bg-amber-50 px-1 py-px text-amber-600")}>
              {t("notAuthorized")}
            </span>
          )}
          {hasFlagRaised && (
            <span className={cn(textStyle.captionMedium, "inline-flex items-center rounded border border-red-600 bg-red-50 px-1 py-px text-red-700")}>
              {t("flagged")}
            </span>
          )}
          {service.inspection && (
            <span className={cn(textStyle.captionMedium, "inline-flex items-center rounded border border-slate-200 px-1 py-px text-slate-500")}>
              {t("inspection")}
            </span>
          )}
        </div>
      </Link>

      {/* Timer actions — only for mine + unassigned, not for "other" */}
      {showTimerArea && (
        <div className="px-4 pb-3 pt-1">
          <ServiceTimer
            service={service}
            estimateId={estimateId}
            ownership={ownership}
            onActionSuccess={handleActionSuccess}
            onMileageRequired={gate.openGate}
          />
        </div>
      )}

      {gate.gateData && (
        <VehicleInfoSheet
          open={gate.gateOpen}
          onDismiss={gate.closeGate}
          gateData={gate.gateData}
          onSave={gate.handleSave}
          isSaving={gate.isSaving}
        />
      )}
    </div>
  );
};
