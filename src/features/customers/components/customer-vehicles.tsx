"use client";

import { useLocale, useTranslations } from "next-intl";
import { format, parseISO } from "date-fns";
import { Archive, Car, Loader2, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import { createPortal } from "react-dom";

import type { CustomerVehicleDetail } from "../types";
import { Button } from "@/shared/components/ui/button";
import { HoverCopyValue } from "@/shared/components/ui/hover-copy-value";

import { useArchiveVehicleMutation } from "../hooks/use-archive-vehicle";

function formatDateSafe(iso: string | undefined | null): string {
  if (!iso) return "—";
  try {
    return format(parseISO(iso), "MMM d, yyyy");
  } catch {
    return "—";
  }
}

interface CustomerVehiclesProps {
  vehicles: CustomerVehicleDetail[];
  loading: boolean;
  error: string | null;
  customerId: string;
  companyId: string | null;
  shopId: string | null;
  onRetry?: () => void;
  onAddVehicle?: () => void;
}

export function CustomerVehicles({
  vehicles,
  loading,
  error,
  customerId,
  companyId,
  shopId,
  onRetry,
  onAddVehicle,
}: CustomerVehiclesProps) {
  const t = useTranslations("customerDetail");
  const locale = useLocale();
  const [archiveTarget, setArchiveTarget] = useState<CustomerVehicleDetail | null>(null);

  const archiveMutation = useArchiveVehicleMutation(customerId, companyId, shopId);

  const sortedVehicles = useMemo(
    () =>
      [...vehicles].sort((a, b) => {
        const aActive = a.isActive !== false ? 1 : 0;
        const bActive = b.isActive !== false ? 1 : 0;
        return bActive - aActive;
      }),
    [vehicles]
  );

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
        <p>{t("vehiclesLoadError")}</p>
        {onRetry ? (
          <Button type="button" variant="primary" size="sm" className="mt-2" onClick={onRetry}>{t("retry")}</Button>
        ) : null}
      </div>
    );
  }

  if (loading && vehicles.length === 0) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-40 animate-pulse rounded-lg border border-gray-100 bg-slate-100 dark:border-gray-800 dark:bg-gray-800/80"
          />
        ))}
      </div>
    );
  }

  if (vehicles.length === 0) {
    return (
      <div className="py-8 text-center">
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("vehiclesEmpty")}</p>
        {onAddVehicle ? (
          <Button
            type="button"
            variant="primary"
            size="sm"
            className="mt-3"
            onClick={onAddVehicle}
          >
            {t("addVehicleButton")}
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3">
        {onAddVehicle ? (
          <div className="flex justify-end">
            <Button type="button" variant="primary" size="sm" onClick={onAddVehicle}>
              {t("addVehicleButton")}
            </Button>
          </div>
        ) : null}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sortedVehicles.map((v) => (
            <VehicleCard
              key={v._id}
              vehicle={v}
              locale={locale}
              isMutating={archiveMutation.isPending}
              onArchive={() => setArchiveTarget(v)}
              onReactivate={() => {
                archiveMutation.mutate({ vehicle: v, isActive: true });
              }}
            />
          ))}
        </div>
      </div>

      {archiveTarget
        ? createPortal(
            <ArchiveConfirmDialog
              onConfirm={() => {
                archiveMutation.mutate(
                  { vehicle: archiveTarget, isActive: false },
                  { onSettled: () => setArchiveTarget(null) }
                );
              }}
              onCancel={() => setArchiveTarget(null)}
              isPending={archiveMutation.isPending}
            />,
            document.body
          )
        : null}
    </>
  );
}

// ── Vehicle card ──────────────────────────────────────

interface VehicleCardProps {
  vehicle: CustomerVehicleDetail;
  locale: string;
  isMutating: boolean;
  onArchive: () => void;
  onReactivate: () => void;
}

function VehicleCard({ vehicle: v, locale, isMutating, onArchive, onReactivate }: VehicleCardProps) {
  const t = useTranslations("customerDetail");
  const isArchived = v.isActive === false;

  const title =
    v.vehicleName ||
    v.name ||
    [v.year, v.make, v.model].filter(Boolean).join(" ");
  const odm = v.ODM?.[v.ODM.length - 1];
  const reading = odm?.reading;
  const unit = odm?.mileageMeasuringUnit || "km";

  return (
    <article
      className={`flex flex-col rounded-lg border p-4 shadow-sm transition-opacity ${
        isArchived
          ? "border-slate-200 bg-slate-50 opacity-60 dark:border-gray-800 dark:bg-gray-900/50"
          : "border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900"
      }`}
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <h4 className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
          <Car className="h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400" strokeWidth={1.5} />
          <span className="line-clamp-2">{title || "—"}</span>
        </h4>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
            !isArchived
              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200"
              : "bg-slate-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
          }`}
        >
          {!isArchived ? t("vehicleActive") : t("vehicleInactive")}
        </span>
      </div>

      <dl className="mt-auto space-y-1.5 text-xs">
        <div className="flex justify-between gap-2">
          <dt className="text-gray-500 dark:text-gray-400">{t("vehicleVin")}</dt>
          <dd className="max-w-[60%] truncate font-mono text-gray-900 dark:text-gray-100">
            {v.VIN ? (
              <HoverCopyValue value={v.VIN} className="justify-end" valueClassName="max-w-[170px]" />
            ) : (
              "—"
            )}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-gray-500 dark:text-gray-400">{t("vehiclePlate")}</dt>
          <dd className="font-mono text-gray-900 dark:text-gray-100">
            {v.licensePlateNo ? <HoverCopyValue value={v.licensePlateNo} /> : "—"}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-gray-500 dark:text-gray-400">{t("vehicleEngine")}</dt>
          <dd className="line-clamp-2 text-right text-gray-800 dark:text-gray-200">
            {v.engine?.trim() || "—"}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-gray-500 dark:text-gray-400">{t("vehicleTransmission")}</dt>
          <dd className="line-clamp-2 text-right text-gray-800 dark:text-gray-200">
            {v.transmission?.trim() || "—"}
          </dd>
        </div>
        {(v.registrationStateCode || v.registrationState) && (
          <div className="flex justify-between gap-2">
            <dt className="text-gray-500 dark:text-gray-400">{t("vehicleRegistration")}</dt>
            <dd className="text-gray-800 dark:text-gray-200">
              {[v.registrationStateCode, v.registrationState].filter(Boolean).join(" · ")}
            </dd>
          </div>
        )}
        {reading != null && (
          <div className="flex justify-between gap-2 border-t border-gray-100 pt-2 dark:border-gray-800">
            <dt className="text-gray-500 dark:text-gray-400">{t("vehicleOdometer")}</dt>
            <dd className="font-mono text-gray-900 dark:text-gray-100">
              {new Intl.NumberFormat(locale).format(reading)} {unit}
            </dd>
          </div>
        )}
        {odm?.readingDate && (
          <div className="flex justify-between gap-2">
            <dt className="text-gray-500 dark:text-gray-400">{t("vehicleOdometerDate")}</dt>
            <dd className="text-gray-800 dark:text-gray-200">{formatDateSafe(odm.readingDate)}</dd>
          </div>
        )}
        {v.notes?.trim() ? (
          <p className="border-t border-gray-100 pt-2 text-gray-600 dark:border-gray-800 dark:text-gray-300">
            {v.notes}
          </p>
        ) : null}
      </dl>

      <div className="mt-3 flex justify-end border-t border-gray-100 pt-3 dark:border-gray-800">
        {isArchived ? (
          <Button
            type="button"
            variant="dim"
            size="sm"
            disabled={isMutating}
            onClick={onReactivate}
          >
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" strokeWidth={1.5} />
            {t("vehicleReactivate")}
          </Button>
        ) : (
          <Button
            type="button"
            variant="dim"
            size="sm"
            disabled={isMutating}
            onClick={onArchive}
          >
            <Archive className="mr-1.5 h-3.5 w-3.5" strokeWidth={1.5} />
            {t("vehicleArchive")}
          </Button>
        )}
      </div>
    </article>
  );
}

// ── Confirmation dialog ───────────────────────────────

interface ArchiveConfirmDialogProps {
  onConfirm: () => void;
  onCancel: () => void;
  isPending: boolean;
}

function ArchiveConfirmDialog({ onConfirm, onCancel, isPending }: ArchiveConfirmDialogProps) {
  const t = useTranslations("customerDetail");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50 dark:bg-black/70"
        onClick={isPending ? undefined : onCancel}
        role="presentation"
      />
      <div
        role="alertdialog"
        aria-labelledby="archive-confirm-title"
        aria-describedby="archive-confirm-body"
        className="relative z-10 w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-gray-700 dark:bg-gray-900"
      >
        <h3 id="archive-confirm-title" className="text-base font-semibold text-gray-900 dark:text-gray-100">
          {t("vehicleArchiveConfirmTitle")}
        </h3>
        <p id="archive-confirm-body" className="mt-2 text-sm text-gray-600 dark:text-gray-300">
          {t("vehicleArchiveConfirmBody")}
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button
            type="button"
            variant="dim"
            size="sm"
            disabled={isPending}
            onClick={onCancel}
          >
            {t("vehicleArchiveCancel")}
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={isPending}
            onClick={onConfirm}
          >
            {isPending ? (
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />
            ) : (
              <Archive className="mr-1.5 h-3.5 w-3.5" strokeWidth={1.5} />
            )}
            {t("vehicleArchiveConfirmAction")}
          </Button>
        </div>
      </div>
    </div>
  );
}
