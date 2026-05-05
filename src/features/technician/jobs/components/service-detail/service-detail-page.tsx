"use client"; // Client: uses hooks for data fetching + navigation

import { useCallback, useMemo, useRef, useState } from "react";
import { AlertTriangle, ArrowDownToLine, ArrowUpFromLine, Archive, CheckCircle2, ChevronRight, Eye, Lock, Pencil, Undo2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { AppButton } from "@/shared/components/ui/app-button";
import { AppHeader } from "@/shared/components/ui/app-header";
import { AppHeaderTabs } from "@/shared/components/ui/app-header-tabs";
import { AppShimmer, ShimmerBox, SkeletonCard } from "@/shared/components/ui/app-shimmer";
import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";
import { useLocation } from "@/shared/providers/location-provider";

import { useServiceDetail, useDotNumberMutation } from "../../hooks/use-dot-numbers";
import { useInspection } from "../../../inspections/hooks/use-inspection";
import { useJobDetail } from "../../hooks/use-job-detail";
import { useServiceNotes, useServiceNotesMutation } from "../../hooks/use-service-notes";
import { ServiceWorkAction } from "../../hooks/use-service-timer";
import { useVehicleInfoGate } from "../../hooks/use-vehicle-info-gate";
import { motorSourceObjectsFromJobVehicle } from "../../../repair-guide/lib/motor-catalog-id";
import { shopVehicleIdFromJobVehicle } from "../../lib/shop-vehicle-id";
import type { DotNumberEntry, TechJobLineItem } from "../../../types";

import { DotNumberEditor } from "../dot-number-editor";
import { RepairGuideTrigger } from "../../../repair-guide/components/repair-guide-trigger";

import { ServiceDetailFlagCard } from "./service-detail-flag-card";
import { ServiceDetailInspectionCard } from "./service-detail-inspection-card";
import { ServiceDetailLabor } from "./service-detail-labor";
import { ServiceDetailParts } from "./service-detail-parts";
import { SectionCard } from "./service-detail-section-card";
import { ServiceDetailServiceCard } from "./service-detail-service-card";
import { VehicleInfoSheet } from "../vehicle-info-sheet";

// ── Types ────────────────────────────────────────────

interface ServiceDetailPageProps {
  estimateId: string;
  serviceId: string;
}

// ── Component ────────────────────────────────────────

export const ServiceDetailPage = ({ estimateId, serviceId }: ServiceDetailPageProps) => {
  const t = useTranslations("techJobDetail");
  const router = useRouter();
  const { shopAppSettings } = useLocation();

  const { data: job, isLoading } = useJobDetail(estimateId);
  const { data: serviceDetail } = useServiceDetail(estimateId, serviceId);
  const dotMutation = useDotNumberMutation(estimateId, serviceId);

  const service = useMemo(
    () => job?.services.find((s) => (s.serviceId ?? s._id) === serviceId),
    [job, serviceId],
  );
  const inspectionId = service?.inspection?.inspectionId;
  const { data: inspectionDetail } = useInspection(inspectionId, inspectionId ? estimateId : undefined);

  const [selectedTab, setSelectedTab] = useState(0);
  const [dotPromptVisible, setDotPromptVisible] = useState(false);
  const dotSectionRef = useRef<HTMLUListElement>(null);

  const shopVehicleId = shopVehicleIdFromJobVehicle(job?.vehicle);
  const vehicleName = useMemo(() => {
    if (!job?.vehicle) return "";
    return typeof job.vehicle.vehicleId === "object"
      ? job.vehicle.vehicleId.name
      : job.vehicle.name ?? "";
  }, [job?.vehicle]);

  const isDotRequired = shopAppSettings.isDotNumberReqOnInv;

  const hasTireItems = service?.items.some((i) => i.type === "tire") ?? false;
  const hasMissingDots = hasTireItems && (service?.items ?? [])
    .filter((i) => i.type === "tire")
    .some((i) => {
      const detailItem = serviceDetail?.service?.items?.find(
        (di) => di.itemId === i.itemId || di._id === i.itemId,
      );
      const dots = detailItem?.dotNumbers ?? i.dotNumbers ?? [];
      return dots.filter((d) => d.dotNumber.trim() !== "").length === 0;
    });

  const handleBeforeComplete = useCallback(() => {
    if (isDotRequired && hasMissingDots) {
      setDotPromptVisible(true);
      setTimeout(() => {
        dotSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        const firstInput = dotSectionRef.current?.querySelector<HTMLInputElement>("input[type='text']");
        firstInput?.focus();
      }, 100);
      return true;
    }
    return false;
  }, [isDotRequired, hasMissingDots]);

  const handleActionSuccess = useCallback(
    (action: ServiceWorkAction) => {
      if (action === ServiceWorkAction.COMPLETE) {
        router.push(`/tech/jobs/${estimateId}`);
      }
    },
    [router, estimateId],
  );

  const vehicleGate = useVehicleInfoGate(estimateId);

  if (isLoading || !service) {
    return <ServiceDetailSkeleton />;
  }

  const tires = service.items.filter((i) => i.type === "tire");
  const parts = service.items.filter((i) => i.type === "part");
  const labor = service.items.filter((i) => i.type === "labor");
  const hasFlagRaised = service.isOfficeFlag || service.isTechFlag;
  const hasInspection = !!service.inspection && !service.items.some((i) => i.type === "tireStorage");
  const tireStorageItems = service.items.filter((i) => i.type === "tireStorage");

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <AppHeader
        title={service.title}
        onBack={() => router.push(`/tech/jobs/${estimateId}`)}
        tabs={
          <AppHeaderTabs
            tabs={[t("serviceTab"), t("repairGuidesTab")]}
            selectedIndex={selectedTab}
            onTabChanged={setSelectedTab}
          />
        }
        rightIcon={
          shopVehicleId && vehicleName ? (
            <RepairGuideTrigger
              shopVehicleId={shopVehicleId}
              vehicleDisplayName={vehicleName}
              extraMotorSources={motorSourceObjectsFromJobVehicle(job?.vehicle)}
              estimateId={estimateId}
              serviceId={serviceId}
              serviceTitle={service.title}
            />
          ) : undefined
        }
      />

      {selectedTab === 0 ? (
        <div className="flex-1 overflow-y-auto p-4">
          {/* Service card with timer */}
          <ServiceDetailServiceCard
            service={service}
            estimateId={estimateId}
            onBeforeComplete={handleBeforeComplete}
            onActionSuccess={handleActionSuccess}
            onMileageRequired={vehicleGate.openGate}
          />

          {vehicleGate.gateData && (
            <VehicleInfoSheet
              open={vehicleGate.gateOpen}
              onDismiss={vehicleGate.closeGate}
              gateData={vehicleGate.gateData}
              onSave={vehicleGate.handleSave}
              isSaving={vehicleGate.isSaving}
            />
          )}

          {/* Flag card */}
          {hasFlagRaised && (
            <div className="mt-6">
              <ServiceDetailFlagCard
                isResolved={false}
                onViewFlag={() => {}}
              />
            </div>
          )}

          {/* Inspection card */}
          {hasInspection && service.inspection && (
            <div className="mt-6">
              <ServiceDetailInspectionCard
                inspectionLabel={service.inspection.title}
                inspectionStatus={inspectionDetail?.status}
                href={`/tech/jobs/${estimateId}/inspection?inspectionId=${service.inspection.inspectionId}&vehicleId=${shopVehicleId ?? ""}`}
              />
            </div>
          )}

          {/* Tire storage */}
          {tireStorageItems.length > 0 && (
            <TireStorageSection
              tireStorageItems={tireStorageItems}
              serviceDetail={serviceDetail}
              estimateId={estimateId}
              serviceId={serviceId}
              service={service}
              shopVehicleId={shopVehicleId}
            />
          )}

          {/* Service notes */}
          <div className="mt-6">
            <ServiceNotesSection
              estimateId={estimateId}
              serviceId={serviceId}
              fallbackNotes={service.notes}
              isExternal={shopAppSettings.isServiceNotesExternal}
            />
          </div>

          {/* Tires — with inline DOT# editor per line item */}
          {tires.length > 0 && (
            <div className="mt-4">
              <SectionCard headerLabel={t("tiresHeader")}>
                <div className="p-4">
                  <ul className="space-y-4" ref={dotSectionRef}>
                    {tires.map((item) => {
                      const detailItem = serviceDetail?.service?.items?.find(
                        (di) => di.itemId === item.itemId || di._id === item.itemId,
                      );
                      const dots: DotNumberEntry[] = detailItem?.dotNumbers ?? item.dotNumbers ?? [];
                      return (
                        <li key={item.itemId} className="space-y-1.5">
                          <div className="flex items-baseline gap-2">
                            <span className={cn(textStyle.bodyMedium, "font-medium text-slate-900")}>
                              {item.title}
                            </span>
                            {item.count > 1 && (
                              <span className={cn(textStyle.captionMedium, "text-slate-500")}>
                                x{item.count}
                              </span>
                            )}
                          </div>
                          {item.description && (
                            <p className={cn(textStyle.caption, "text-slate-500")}>{item.description}</p>
                          )}
                          <DotNumberEditor
                            dotNumbers={dots}
                            tireCount={item.count}
                            onSave={async (newDots) => {
                              await dotMutation.mutateAsync({
                                itemId: detailItem?._id ?? item.itemId,
                                dotNumbers: newDots,
                              });
                            }}
                            isSaving={dotMutation.isPending}
                            autoEdit={dotPromptVisible && dots.filter((d) => d.dotNumber.trim() !== "").length === 0}
                          />
                        </li>
                      );
                    })}
                  </ul>

                  {dotPromptVisible && hasMissingDots && (
                    <div className="mt-3 flex items-center gap-2 rounded-lg border border-amber-700 bg-amber-50 px-3 py-2">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-700" />
                      <p className={cn(textStyle.captionMedium, "flex-1 leading-snug text-amber-700")}>
                        {t("dotRecommendedBeforeComplete")}
                      </p>
                      <button
                        type="button"
                        onClick={() => setDotPromptVisible(false)}
                        className={cn(textStyle.captionMedium, "shrink-0 cursor-pointer font-medium text-amber-700 underline underline-offset-2")}
                      >
                        {t("completeAnyway")}
                      </button>
                    </div>
                  )}
                </div>
              </SectionCard>
            </div>
          )}

          {/* Parts */}
          {parts.length > 0 && (
            <div className="mt-4">
              <ServiceDetailParts parts={parts} />
            </div>
          )}

          {/* Labor */}
          {labor.length > 0 && (
            <div className="mt-4">
              <ServiceDetailLabor labor={labor} />
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-center">
          <p className={cn(textStyle.bodyMedium, "text-slate-500")}>
            {t("repairGuidesComingSoon")}
          </p>
        </div>
      )}
    </div>
  );
};

// ── Service Notes Section ────────────────────────────

interface ServiceNotesSectionProps {
  estimateId: string;
  serviceId: string;
  fallbackNotes?: string;
  isExternal: boolean;
}

function ServiceNotesSection({
  estimateId,
  serviceId,
  fallbackNotes,
  isExternal,
}: ServiceNotesSectionProps) {
  const t = useTranslations("techJobDetail");
  const { data: fetchedNotes, isLoading: notesLoading } = useServiceNotes(estimateId, serviceId);
  const mutation = useServiceNotesMutation(estimateId, serviceId);

  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState("");

  const notes = fetchedNotes ?? fallbackNotes ?? "";

  const handleEdit = () => {
    setDraft(notes);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setDraft("");
  };

  const handleSave = async () => {
    await mutation.mutateAsync(draft);
    setIsEditing(false);
  };

  return (
    <SectionCard headerLabel={t("serviceNotesHeader")}>
      <div className="px-4 pt-2 pb-4">
        {isEditing ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-1.5">
              {isExternal ? (
                <>
                  <Eye className="h-3.5 w-3.5 text-slate-500" />
                  <span className={cn(textStyle.caption, "text-slate-500")}>
                    {t("notesVisibleToCustomers")}
                  </span>
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5 text-slate-500" />
                  <span className={cn(textStyle.caption, "text-slate-500")}>
                    {t("notesInternalOnly")}
                  </span>
                </>
              )}
            </div>

            <textarea
              className={cn(
                textStyle.body,
                "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900",
                "placeholder:text-slate-400 focus:border-teal-600 focus:ring-1 focus:ring-teal-600 focus:outline-none",
              )}
              rows={4}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={t("addNote")}
              autoFocus
            />

            <div className="flex items-center justify-end gap-2">
              <AppButton
                text={t("cancelEdit")}
                buttonStyle="secondary"
                buttonType="outlined"
                size="sm"
                onPress={handleCancel}
              />
              <AppButton
                text={t("saveNotes")}
                buttonStyle="primary"
                buttonType="filled"
                size="sm"
                onPress={handleSave}
                loading={mutation.isPending}
              />
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-2">
            <p className={cn(textStyle.body, "flex-1 text-slate-900")}>
              {notesLoading ? "…" : notes || t("noServiceNotes")}
            </p>
            <button
              type="button"
              className="shrink-0 rounded-full p-1.5 text-slate-500 active:bg-slate-100"
              onClick={handleEdit}
            >
              <Pencil className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </SectionCard>
  );
}

// ── Tire Storage Section ─────────────────────────────

interface TireStorageSectionProps {
  tireStorageItems: TechJobLineItem[];
  serviceDetail: ReturnType<typeof useServiceDetail>["data"];
  estimateId: string;
  serviceId: string;
  service: { inspection?: { inspectionId: string } | undefined };
  shopVehicleId?: string;
}

function TireStorageSection({
  tireStorageItems,
  serviceDetail,
  estimateId,
  serviceId,
  service,
  shopVehicleId,
}: TireStorageSectionProps) {
  const t = useTranslations("techJobDetail");

  return (
    <div className="mt-6 rounded-lg border border-slate-200 bg-white p-4">
      <p className={cn(textStyle.bodyMedium, "mb-3 text-slate-900")}>
        {t("tireStorageHeader")}
      </p>
      <div className="flex flex-col gap-4">
        {tireStorageItems.map((item) => {
          const detailItem = serviceDetail?.service?.items?.find(
            (di) => di.itemId === item.itemId || di._id === item.itemId,
          );
          const storageStatus = detailItem?.tireStorageStatus ?? "";
          const isReturned = detailItem?.isReturned ?? false;
          const templateName = detailItem?.title || item.title;
          const description = detailItem?.description || item.description;
          const isOut = storageStatus === "return" || isReturned;

          return (
            <div key={item.itemId} className="flex flex-col gap-2">
              {/* Direction badge + template + description */}
              <div className="flex items-center gap-1.5">
                {isOut ? (
                  <ArrowUpFromLine className="h-3.5 w-3.5 text-amber-600" />
                ) : (
                  <ArrowDownToLine className="h-3.5 w-3.5 text-teal-700" />
                )}
                <span className={cn(textStyle.captionMedium, isOut ? "text-amber-600" : "text-teal-700")}>
                  {isOut ? t("tiresOut") : t("tiresIn")}
                </span>
              </div>
              <p className={cn(textStyle.body, "text-slate-900")}>{templateName}</p>
              {description && (
                <p className={cn(textStyle.caption, "text-slate-500")}>{description}</p>
              )}

              {/* Action */}
              {isReturned ? (
                <TireStorageStatusBadge label={t("tiresReturned")} variant="success" />
              ) : storageStatus === "return" ? (
                <Link href={`/tech/jobs/${estimateId}/tire-storage/return?itemId=${item.itemId}`}>
                  <AppButton
                    text={t("returnTires")}
                    buttonStyle="warning"
                    buttonType="outlined"
                    expand
                    leftIcon={<Undo2 className="h-4 w-4" />}
                    onPress={() => {}}
                  />
                </Link>
              ) : storageStatus === "store" ? (
                <Link
                  href={`/tech/jobs/${estimateId}/tire-storage/store?itemId=${item.itemId}&serviceId=${serviceId}${service.inspection ? `&inspectionId=${service.inspection.inspectionId}&vehicleId=${shopVehicleId ?? ""}` : ""}&mode=edit`}
                >
                  <TireStorageStatusBadge label={t("tiresStored")} variant="success" hasChevron />
                </Link>
              ) : (
                <Link
                  href={`/tech/jobs/${estimateId}/tire-storage/store?itemId=${item.itemId}&serviceId=${serviceId}${service.inspection ? `&inspectionId=${service.inspection.inspectionId}&vehicleId=${shopVehicleId ?? ""}` : ""}`}
                >
                  <AppButton
                    text={t("storeTires")}
                    buttonStyle="primary"
                    buttonType="outlined"
                    expand
                    leftIcon={<Archive className="h-4 w-4" />}
                    onPress={() => {}}
                  />
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TireStorageStatusBadge({
  label,
  variant,
  hasChevron,
}: {
  label: string;
  variant: "success";
  hasChevron?: boolean;
}) {
  const colorMap = {
    success: "border-green-700 bg-green-50 text-green-700",
  };
  return (
    <div className={cn(
      "flex items-center gap-2 rounded-full border px-4 py-2.5",
      colorMap[variant],
    )}>
      <CheckCircle2 className="h-4 w-4" />
      <span className={cn(textStyle.label, "flex-1")}>{label}</span>
      {hasChevron && <ChevronRight className="h-4 w-4" />}
    </div>
  );
}

// ── Skeleton ─────────────────────────────────────────

function ServiceDetailSkeleton() {
  return (
    <div className="flex flex-col gap-4 p-4">
      <AppShimmer>
        <ShimmerBox width="100%" height={140} borderRadius={20} />
      </AppShimmer>
      <SkeletonCard>
        <ShimmerBox width={200} height={18} />
        <div className="mt-3" />
        <ShimmerBox width="100%" height={44} borderRadius={9999} />
      </SkeletonCard>
      <SkeletonCard>
        <ShimmerBox width="100%" height={60} />
      </SkeletonCard>
    </div>
  );
}
