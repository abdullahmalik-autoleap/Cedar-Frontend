"use client"; // Client: opens Motor repair guide flyout from vehicle/service context

import { BookOpen } from "lucide-react";
import { useTranslations } from "next-intl";

import { useVehicleDetail } from "../../vehicle/hooks/use-vehicle-fluids";
import {
  motorCatalogVehicleIdFromSources,
  motorGuideFiltersFromSources,
} from "../lib/motor-catalog-id";
import type { RepairGuideTab } from "../types";

import { useRepairGuideLauncher } from "./repair-guide-context";

// ── Types ────────────────────────────────────────────

interface RepairGuideTriggerProps {
  shopVehicleId: string;
  vehicleDisplayName: string;
  /**
   * Extra API-shaped objects to scan for Motor catalog ids (e.g. embedded
   * `job.vehicle.vehicleId` when it is populated beyond `GET /vehicles/:id`).
   */
  extraMotorSources?: unknown[];
  estimateId?: string;
  serviceId?: string;
  serviceTitle?: string;
  initialTab?: RepairGuideTab;
  className?: string;
}

// ── Component ────────────────────────────────────────

export function RepairGuideTrigger({
  shopVehicleId,
  vehicleDisplayName,
  extraMotorSources,
  estimateId,
  serviceId,
  serviceTitle,
  initialTab,
  className,
}: RepairGuideTriggerProps) {
  const t = useTranslations("repairGuide");
  const { openRepairGuide } = useRepairGuideLauncher();
  const { data: vehicle, isLoading } = useVehicleDetail(shopVehicleId);

  const motorCatalogVehicleId = motorCatalogVehicleIdFromSources(
    shopVehicleId,
    vehicle,
    ...(extraMotorSources ?? [])
  );
  const motorGuideFilters = motorGuideFiltersFromSources(
    vehicle,
    ...(extraMotorSources ?? [])
  );

  const displayName = vehicle?.name?.trim().length ? vehicle.name : vehicleDisplayName;
  const isMotorConnected = vehicle?.isMotorConnected ?? false;

  return (
    <button
      type="button"
      disabled={isLoading}
      title={t("triggerTitle")}
      aria-label={t("triggerAria")}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        openRepairGuide(
          {
            shopVehicleId,
            ...(motorCatalogVehicleId
              ? { motorCatalogVehicleId }
              : {}),
            ...(motorGuideFilters ? { motorGuideFilters } : {}),
            vehicleDisplayName: displayName,
            isMotorConnected,
            estimateId,
            serviceId,
            serviceTitle,
          },
          initialTab ? { tab: initialTab } : undefined
        );
      }}
      className={
        className ??
        "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded text-teal-700 hover:bg-teal-50 disabled:opacity-40"
      }
    >
      <BookOpen className="h-4 w-4" strokeWidth={1.75} />
    </button>
  );
}
