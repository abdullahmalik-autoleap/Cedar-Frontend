"use client"; // Client: uses hooks for job detail + concerns + RO summary

import { useState, useMemo, useCallback } from "react";
import { MessageSquare, Sparkles, Timer } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { AppHeader } from "@/shared/components/ui/app-header";
import { AppHeaderTabs } from "@/shared/components/ui/app-header-tabs";
import { AppSelectionChip } from "@/shared/components/ui/app-selection-chip";
import { AppVehicleCard } from "@/shared/components/ui/app-vehicle-card";
import { AppShimmer, ShimmerBox, SkeletonCard } from "@/shared/components/ui/app-shimmer";
import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import { useLocation } from "@/shared/providers/location-provider";

import { useActiveServiceTimer } from "../../clock/hooks/use-clock-status";
import { useJobDetail, useOrderConcerns, useServiceWriter } from "../hooks/use-job-detail";
import { useRoSummary } from "../../repair-guide/hooks/use-ro-summary";
import { useVehicleDetail } from "../../vehicle/hooks/use-vehicle-fluids";
import { useTechIdentity } from "../../shared/hooks/use-tech-identity";
import { getEffectiveTechStatus } from "../lib/effective-tech-status";
import { getServiceOwnership, partitionServicesByOwnership } from "../lib/service-ownership";
import { motorCatalogVehicleIdFromDetail, motorGuideFiltersFromSources } from "../../repair-guide/lib/motor-catalog-id";
import { formatLogTimestamp } from "../lib/timer-utils";
import { shopVehicleIdFromJobVehicle } from "../lib/shop-vehicle-id";
import type { RoSummaryRequest, TechJobService } from "../../types";

import { RoSummaryPanel, RoSummarySkeleton } from "../../repair-guide/components/ro-summary-panel";
import { ServiceCard } from "./service-card";

// ── Types ────────────────────────────────────────────

interface JobDetailProps {
  estimateId: string;
}

// ── Filter chips ────────────────────────────────────

const CHIP_KEYS = ["active", "flagged", "inspections", "all", "completed"] as const;
type ChipKey = (typeof CHIP_KEYS)[number];

function filterServices(services: TechJobService[], chip: ChipKey, techId: string | null | undefined): TechJobService[] {
  switch (chip) {
    case "flagged":
      return services.filter((s) => s.isOfficeFlag || s.isTechFlag);
    case "inspections":
      return services.filter((s) => s.inspection);
    case "completed": {
      return services.filter((s) => {
        const es = getEffectiveTechStatus(s, techId);
        return es === "completed" || es === "complete";
      });
    }
    case "active": {
      return services.filter((s) => {
        const es = getEffectiveTechStatus(s, techId);
        return es !== "completed" && es !== "complete";
      });
    }
    case "all":
    default:
      return services;
  }
}

// ── Component ────────────────────────────────────────

export const JobDetail = ({ estimateId }: JobDetailProps) => {
  const t = useTranslations("techJobDetail");
  const router = useRouter();
  const { shopAppSettings } = useLocation();
  const { techId } = useTechIdentity();
  const { data: job, isLoading, isError, refetch } = useJobDetail(estimateId);
  const { data: concerns } = useOrderConcerns(estimateId);
  const { data: serviceWriter } = useServiceWriter(estimateId);
  const { data: activeTimer } = useActiveServiceTimer();

  const vehicleIdForDetail = shopVehicleIdFromJobVehicle(job?.vehicle);
  const { data: vehicleDetail } = useVehicleDetail(vehicleIdForDetail);
  const { data: summaryData, hasCached: hasCachedSummary, generate: generateSummary, isPending: isSummaryPending, isError: isSummaryError, reset: resetSummary } = useRoSummary(estimateId);
  const [showBriefing, setShowBriefing] = useState(false);

  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedChip, setSelectedChip] = useState<ChipKey>("active");

  const logsForOrder =
    activeTimer?.timeLogs?.filter((l) => l.orderId === estimateId) ?? [];
  const recentLogs = [...logsForOrder]
    .slice(Math.max(0, logsForOrder.length - 10))
    .reverse();
  const inProgressLog = logsForOrder.find((l) => l.isInProgress);
  const inProgressTitle =
    inProgressLog?.title ??
    job?.services.find((s) => s._id === inProgressLog?.workId || s.serviceId === inProgressLog?.workId)?.title;

  const visibleChips = useMemo(() => {
    if (!job) return [];
    return CHIP_KEYS.filter((key) => {
      if (key === "all") return true;
      return filterServices(job.services, key, techId).length > 0;
    });
  }, [job, techId]);

  const partitioned = useMemo(() => {
    if (!job) return { myServices: [], unassignedServices: [], otherServices: [] };
    const filtered = filterServices(job.services, selectedChip, techId);
    const sorted = [...filtered].sort((a, b) => (a.serviceId ?? "").localeCompare(b.serviceId ?? ""));
    return partitionServicesByOwnership(sorted, techId);
  }, [job, selectedChip, techId]);

  const hasAnyServices =
    partitioned.myServices.length > 0 ||
    partitioned.unassignedServices.length > 0 ||
    partitioned.otherServices.length > 0;

  const showSectionHeaders =
    (partitioned.myServices.length > 0 ? 1 : 0) +
    (partitioned.unassignedServices.length > 0 ? 1 : 0) +
    (partitioned.otherServices.length > 0 ? 1 : 0) > 1;

  const vehicleName = useMemo(() => {
    if (!job) return "";
    return typeof job.vehicle?.vehicleId === "object"
      ? job.vehicle.vehicleId.name
      : job.vehicle?.name ?? "";
  }, [job]);

  const vehicleId = shopVehicleIdFromJobVehicle(job?.vehicle);
  const vObj = job?.vehicle && typeof job.vehicle.vehicleId === "object" ? job.vehicle.vehicleId : null;

  const resolvedMotorVehicleId = useMemo(
    () => motorCatalogVehicleIdFromDetail(vehicleDetail),
    [vehicleDetail]
  );
  const resolvedMotorFilters = useMemo(
    () => motorGuideFiltersFromSources(vehicleDetail, vObj),
    [vehicleDetail, vObj]
  );

  const handleGenerateSummary = useCallback(() => {
    if (!job || !vehicleId || isSummaryPending) return;
    setShowBriefing(true);
    if (hasCachedSummary) return;
    const req: RoSummaryRequest = {
      estimateId,
      vehicleId,
      vehicleDisplayName: vehicleName,
      vehicleYear: vObj?.year ?? job.vehicleYear,
      currentMileage: vObj?.ODM?.[0]?.reading,
      motorVehicleId: resolvedMotorVehicleId,
      motorEN: resolvedMotorFilters?.EN,
      motorCO: resolvedMotorFilters?.CO,
      motorSM: resolvedMotorFilters?.SM,
      isMotorConnected: vehicleDetail?.isMotorConnected,
      isCarfaxConnected: vehicleDetail?.isCarfaxConnected,
      concerns: (concerns ?? []).map((c) => ({
        notes: c.notes,
        services: c.services
          ?.filter((s): s is typeof s & { title: string } => !!s.title)
          .map((s) => ({ title: s.title })),
      })),
      shopNotes: job.shopNotes,
      currentServices: job.services.map((s) => ({ title: s.title, status: s.status })),
    };
    generateSummary(req);
  }, [job, vehicleId, isSummaryPending, hasCachedSummary, estimateId, vehicleName, vObj, vehicleDetail, resolvedMotorVehicleId, resolvedMotorFilters, concerns, generateSummary]);

  if (isLoading) {
    return <JobDetailSkeleton />;
  }

  if (isError || !job) {
    return (
      <div className="py-8 text-center">
        <p className={cn(textStyle.bodyMedium, "text-slate-700")}>
          {t("loadError")}
        </p>
        <button
          onClick={() => refetch()}
          className={cn(textStyle.label, "mt-2 cursor-pointer text-teal-700")}
        >
          {t("retry")}
        </button>
      </div>
    );
  }

  const plateNumber = vObj?.licensePlateNo ?? "";
  const year = vObj?.year?.toString() ?? job.vehicleYear?.toString() ?? "";
  const make = vObj?.make ?? "";

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <AppHeader
        title={t("repairOrderTitle")}
        onBack={() => router.push("/tech/jobs")}
        tabs={
          <AppHeaderTabs
            tabs={[t("detailsTab"), t("repairHistoryTab")]}
            selectedIndex={selectedTab}
            onTabChanged={setSelectedTab}
          />
        }
      />

      {selectedTab === 0 ? (
        <div className="flex-1 overflow-y-auto">
          {/* RO # + service advisor */}
          <div className="flex items-center gap-1.5 px-4 pt-4">
            <span className={cn(textStyle.captionMedium, "text-slate-900")}>
              RO# {job.code}
            </span>
            {(job.serviceWriter?.name ?? serviceWriter?.name) && (
              <>
                <span className="text-slate-300">&bull;</span>
                <span className={cn(textStyle.caption, "text-slate-500")}>
                  {job.serviceWriter?.name ?? serviceWriter?.name}
                </span>
              </>
            )}
          </div>

          {/* Vehicle card */}
          <div className="px-4 pt-2 pb-0">
            <AppVehicleCard
              modelName={vehicleName}
              year={year}
              make={make}
              plateNumber={plateNumber}
              imageUrl={job.vehicle?.imgUrl}
              onVehicleDetails={
                vehicleId
                  ? () => router.push(`/tech/jobs/${estimateId}/vehicle?vehicleId=${vehicleId}`)
                  : undefined
              }
            />
          </div>

          {/* AI Briefing — button always shown until tapped; panel hidden on re-mount */}
          {!showBriefing && vehicleId && (
            <div className="px-4 pt-3">
              <button
                type="button"
                onClick={handleGenerateSummary}
                className={cn(
                  "flex w-full items-center justify-center gap-2 rounded-lg border border-teal-200 bg-teal-50 px-4 py-2.5 transition-colors active:bg-teal-100",
                  textStyle.bodyMedium,
                  "text-teal-700"
                )}
              >
                <Sparkles className="h-4 w-4" />
                {t("seeBriefing")}
              </button>
            </div>
          )}
          {showBriefing && isSummaryPending && <RoSummarySkeleton />}
          {showBriefing && isSummaryError && !summaryData && (
            <div className="mx-4 mt-4 rounded-lg border border-red-200 bg-red-50 p-3">
              <p className={cn(textStyle.body, "text-red-700")}>{t("summaryError")}</p>
              <button
                type="button"
                onClick={() => {
                  resetSummary();
                  handleGenerateSummary();
                }}
                className={cn(textStyle.bodyMedium, "mt-1 text-red-600 underline")}
              >
                {t("retry")}
              </button>
            </div>
          )}
          {showBriefing && summaryData && <RoSummaryPanel data={summaryData} />}

          {/* Active timer tracking */}
          {(inProgressLog || recentLogs.length > 0) && (
            <div className="mx-4 mt-4 rounded-lg border border-teal-700 bg-teal-50 p-3">
              <h3 className={cn(textStyle.captionMedium, "mb-2 flex items-center gap-1.5 uppercase tracking-wider text-teal-700")}>
                <Timer className="h-3.5 w-3.5" />
                {t("activeTracking")}
              </h3>
              {inProgressLog && (
                <p className={cn(textStyle.bodyMedium, "mb-2 font-medium text-slate-900")}>
                  {t("timeLogInProgress", { title: inProgressTitle ?? t("service") })}
                </p>
              )}
              {recentLogs.length > 0 && (
                <ul className="max-h-40 space-y-1.5 overflow-y-auto">
                  {recentLogs.map((log) => (
                    <li
                      key={log._id}
                      className={cn("flex flex-wrap items-baseline justify-between gap-2 border-b border-teal-700/20 pb-1 last:border-0", textStyle.caption, "text-slate-700")}
                    >
                      <span className="font-mono text-[10px] text-slate-500">
                        {formatLogTimestamp(log.start)}
                        {log.end ? ` – ${formatLogTimestamp(log.end)}` : ""}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-left">
                        {log.title ?? log.workType}
                        {log.isInProgress ? ` · ${t("inProgressBadge")}` : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Customer concerns — hidden when briefing panel is visible (briefing includes them) */}
          {!(showBriefing && summaryData) && concerns && concerns.length > 0 && (
            <div className="mx-4 mt-4">
              <h3 className={cn(textStyle.captionMedium, "mb-2 flex items-center gap-1.5 uppercase tracking-wider text-slate-700")}>
                <MessageSquare className="h-3.5 w-3.5" />
                {t("customerConcerns")}
              </h3>
              <div className="flex flex-col gap-2">
                {concerns.map((concern) => (
                  <div
                    key={concern._id}
                    className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm"
                  >
                    <p className={cn(textStyle.bodyMedium, "text-slate-700")}>{concern.notes}</p>
                    {(concern.services?.length ?? 0) > 0 && (
                      <p className={cn(textStyle.caption, "mt-1 text-slate-500")}>
                        {(concern.services ?? []).map((s) => s.title).join(", ")}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Filter chips — only render chips with matching services */}
          {visibleChips.length > 1 && (
            <div className="mt-4 flex gap-2 overflow-x-auto px-4 pb-1">
              {visibleChips.map((key) => (
                <AppSelectionChip
                  key={key}
                  label={t(`chip_${key}`)}
                  selected={selectedChip === key}
                  onTap={() => setSelectedChip(key)}
                />
              ))}
            </div>
          )}

          {/* Services list — grouped by ownership */}
          <div className="flex flex-col gap-4 p-4">
            {!hasAnyServices && (
              <p className={cn("py-4 text-center", textStyle.bodyMedium, "text-slate-400")}>
                {t("noServicesInFilter")}
              </p>
            )}

            {partitioned.myServices.length > 0 && (
              <ServiceSection
                heading={showSectionHeaders ? t("sectionYourServices", { count: partitioned.myServices.length }) : undefined}
                headingColor="text-teal-700"
                services={partitioned.myServices}
                estimateId={estimateId}
                techId={techId}
              />
            )}

            {partitioned.unassignedServices.length > 0 && (
              <ServiceSection
                heading={showSectionHeaders ? t("sectionUnassigned", { count: partitioned.unassignedServices.length }) : undefined}
                headingColor="text-slate-500"
                services={partitioned.unassignedServices}
                estimateId={estimateId}
                techId={techId}
              />
            )}

            {partitioned.otherServices.length > 0 && (
              <ServiceSection
                heading={showSectionHeaders ? t("sectionOtherTechnicians", { count: partitioned.otherServices.length }) : undefined}
                headingColor="text-slate-400"
                services={partitioned.otherServices}
                estimateId={estimateId}
                techId={techId}
              />
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-center">
          <p className={cn(textStyle.bodyMedium, "text-slate-500")}>
            {t("repairHistoryComingSoon")}
          </p>
        </div>
      )}
    </div>
  );
};

// ── Service Section ──────────────────────────────────

interface ServiceSectionProps {
  heading?: string;
  headingColor: string;
  services: TechJobService[];
  estimateId: string;
  techId: string | null | undefined;
}

function ServiceSection({ heading, headingColor, services, estimateId, techId }: ServiceSectionProps) {
  return (
    <>
      {heading && (
        <h3 className={cn(textStyle.captionMedium, "uppercase tracking-wider", headingColor)}>
          {heading}
        </h3>
      )}
      {services.map((service, idx) => (
        <ServiceCard
          key={service.serviceId ?? service._id ?? idx}
          service={service}
          estimateId={estimateId}
          ownership={getServiceOwnership(service, techId)}
        />
      ))}
    </>
  );
}

// ── Skeleton ─────────────────────────────────────────

function JobDetailSkeleton() {
  return (
    <div className="flex flex-col gap-4 p-4">
      <AppShimmer>
        <ShimmerBox width="100%" height={120} borderRadius={20} />
      </AppShimmer>
      <div className="flex gap-2 overflow-x-auto">
        {[0, 1, 2, 3].map((i) => (
          <AppShimmer key={i}>
            <ShimmerBox width={90} height={36} borderRadius={9999} />
          </AppShimmer>
        ))}
      </div>
      {[0, 1].map((i) => (
        <SkeletonCard key={i}>
          <ShimmerBox width={200} height={18} />
          <div className="mt-3" />
          <ShimmerBox width="100%" height={44} borderRadius={9999} />
        </SkeletonCard>
      ))}
    </div>
  );
}
