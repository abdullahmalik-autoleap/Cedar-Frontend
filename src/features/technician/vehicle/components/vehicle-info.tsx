"use client"; // Client: uses hooks for vehicle data

import { Droplets, History } from "lucide-react";
import { useTranslations } from "next-intl";

import { HoverCopyValue } from "@/shared/components/ui/hover-copy-value";

import {
  useVehicleDetail,
  useVehicleFluids,
  useVehicleOrderHistory,
} from "../hooks/use-vehicle-fluids";

import { RepairGuideTrigger } from "../../repair-guide/components/repair-guide-trigger";
import type { VehicleFluidsResponse } from "../../types";

// ── Vehicle Fluids Card ──────────────────────────────

interface VehicleFluidsCardProps {
  fluids: VehicleFluidsResponse;
}

export const VehicleFluidsCard = ({ fluids }: VehicleFluidsCardProps) => {
  const t = useTranslations("techVehicle");

  return (
    <div>
      <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-700">
        <Droplets className="h-3.5 w-3.5" />
        {t("fluidSpecs")}
      </h3>
      <div className="flex flex-col gap-2">
        {fluids.fliudSpecs.map((spec) => (
          <div
            key={spec.name}
            className="rounded-lg bg-slate-50 p-2"
          >
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-700">
              {spec.name}
            </p>
            <p className="text-xs text-slate-700">
              {spec.specs}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

// ── Full Vehicle Info Panel ──────────────────────────

interface VehicleInfoProps {
  vehicleId: string;
}

export const VehicleInfo = ({ vehicleId }: VehicleInfoProps) => {
  const t = useTranslations("techVehicle");
  const { data: vehicle, isLoading } = useVehicleDetail(vehicleId);
  const { data: fluids } = useVehicleFluids(vehicleId);
  const { data: history } = useVehicleOrderHistory(vehicleId);

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-teal-700" />
      </div>
    );
  }

  if (!vehicle) return null;

  const latestOdm = vehicle.ODM?.[vehicle.ODM.length - 1];
  const currentOwnerOrders = history?.orders?.currentOwner ?? [];

  return (
    <div className="flex flex-col gap-4 p-4">
      {/* Vehicle header */}
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-base font-medium text-slate-900">
            {vehicle.name}
          </h2>
          <RepairGuideTrigger
            shopVehicleId={vehicleId}
            vehicleDisplayName={vehicle.name}
          />
        </div>
        <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs sm:grid-cols-3">
          <DetailRow label={t("year")} value={String(vehicle.year)} />
          <DetailRow label={t("make")} value={vehicle.make} />
          <DetailRow label={t("model")} value={vehicle.model} />
          {vehicle.trim && (
            <DetailRow label={t("trim")} value={vehicle.trim} />
          )}
          {vehicle.engine && (
            <DetailRow label={t("engine")} value={vehicle.engine} />
          )}
          {vehicle.VIN && (
            <DetailRow label={t("vin")} value={vehicle.VIN} copyable />
          )}
          {vehicle.licensePlateNo && (
            <DetailRow label={t("plate")} value={vehicle.licensePlateNo} copyable />
          )}
          {latestOdm && (
            <DetailRow
              label={t("odometer")}
              value={`${latestOdm.reading.toLocaleString()} ${latestOdm.mileageMeasuringUnit ?? "km"}`}
            />
          )}
        </div>
      </div>

      {/* Fluid specs */}
      {fluids && <VehicleFluidsCard fluids={fluids} />}

      {/* Order history */}
      {currentOwnerOrders.length > 0 && (
        <div>
          <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-700">
            <History className="h-3.5 w-3.5" />
            {t("orderHistory")}
          </h3>
          <div className="flex flex-col gap-2">
            {currentOwnerOrders.map((order) => (
              <div
                key={order._id}
                className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    #{order.code ?? order._id.slice(-6)}
                  </p>
                  <p className="text-xs text-slate-400">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ── Helpers ──────────────────────────────────────────

function DetailRow({ label, value, copyable = false }: { label: string; value: string; copyable?: boolean }) {
  return (
    <div>
      <span className="text-slate-700">{label}: </span>
      {copyable ? (
        <HoverCopyValue
          value={value}
          className="align-middle"
          valueClassName="font-medium text-slate-700"
        />
      ) : (
        <span className="font-medium text-slate-700">{value}</span>
      )}
    </div>
  );
}
