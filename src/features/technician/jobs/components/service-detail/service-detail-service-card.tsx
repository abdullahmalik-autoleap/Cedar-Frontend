"use client"; // Client: wraps ServiceTimer which needs state

import { useMemo } from "react";
import { Wrench, ShieldCheck, ShieldAlert } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import type { ServiceWorkAction } from "../../hooks/use-service-timer";
import { useTechIdentity } from "../../../shared/hooks/use-tech-identity";
import { getEffectiveTechStatus } from "../../lib/effective-tech-status";
import { getServiceOwnership } from "../../lib/service-ownership";
import type { TechJobService, MileageRequiredResponse } from "../../../types";

import { ServiceTimer } from "../service-timer";
import { TechAvatarStack, buildTechAvatarList } from "../tech-avatar-stack";

// ── Types ────────────────────────────────────────────

interface ServiceDetailServiceCardProps {
  service: TechJobService;
  estimateId: string;
  onBeforeComplete?: () => boolean;
  onActionSuccess?: (action: ServiceWorkAction) => void;
  onMileageRequired?: (data: MileageRequiredResponse, retryAction: () => void) => void;
}

// ── Status key map ───────────────────────────────────

const STATUS_KEY: Record<string, string> = {
  new: "status_new",
  inprogress: "status_inprogress",
  pause: "status_pause",
  complete: "status_complete",
  completed: "status_completed",
};

// ── Component ────────────────────────────────────────

export const ServiceDetailServiceCard = ({
  service,
  estimateId,
  onBeforeComplete,
  onActionSuccess,
  onMileageRequired,
}: ServiceDetailServiceCardProps) => {
  const t = useTranslations("techJobDetail");
  const { techId } = useTechIdentity();
  const ownership = getServiceOwnership(service, techId);

  const avatarTechs = useMemo(
    () => buildTechAvatarList(service.tech, service.hTechOne, service.hTechTwo),
    [service.tech, service.hTechOne, service.hTechTwo],
  );

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex items-center gap-1">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center">
          <Wrench className="h-5 w-5 text-slate-500" />
        </div>
        <span className={cn(textStyle.body, "flex-1 truncate text-slate-900")}>
          {service.title}
        </span>
        <TechAvatarStack
          techs={avatarTechs}
          unassigned={ownership === "unassigned"}
        />
      </div>

      {/* Status tags */}
      <div className="ml-2 mt-1 flex flex-wrap items-center gap-1.5">
        {service.serviceAuthHistory?.some((e) => e.status === "approved") ? (
          <span className={cn(textStyle.captionMedium, "inline-flex items-center gap-0.5 rounded border border-slate-200 px-1 py-px text-slate-500")}>
            <ShieldCheck className="h-2.5 w-2.5" />
            {t("authorized")}
          </span>
        ) : (
          <span className={cn(textStyle.captionMedium, "inline-flex items-center gap-0.5 rounded border border-amber-600 bg-amber-50 px-1 py-px text-amber-600")}>
            <ShieldAlert className="h-2.5 w-2.5" />
            {t("notAuthorized")}
          </span>
        )}
        <span className={cn(textStyle.captionMedium, "inline-flex items-center rounded border border-slate-200 px-1 py-px text-slate-500")}>
          {t(STATUS_KEY[getEffectiveTechStatus(service, techId)] ?? "status_new")}
        </span>
      </div>

      <div className="mt-4">
        <ServiceTimer
          service={service}
          estimateId={estimateId}
          ownership={ownership}
          onBeforeComplete={onBeforeComplete}
          onActionSuccess={onActionSuccess}
          onMileageRequired={onMileageRequired}
        />
      </div>
    </div>
  );
};
