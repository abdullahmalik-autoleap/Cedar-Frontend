"use client"; // Client: uses hooks for appointment data

import Link from "next/link";
import { CalendarDays, ChevronRight, MapPin } from "lucide-react";
import { useTranslations } from "next-intl";

import { useTechAppointments } from "../hooks/use-tech-appointments";

import { RepairGuideTrigger } from "../../repair-guide/components/repair-guide-trigger";

// ── Types ────────────────────────────────────────────

interface TodayAppointmentsProps {
  techId: string;
}

// ── Helpers ──────────────────────────────────────────

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function isSameDay(iso: string, ref: Date): boolean {
  const d = new Date(iso);
  return (
    d.getFullYear() === ref.getFullYear() &&
    d.getMonth() === ref.getMonth() &&
    d.getDate() === ref.getDate()
  );
}

// ── Component ────────────────────────────────────────

export const TodayAppointments = ({ techId }: TodayAppointmentsProps) => {
  const t = useTranslations("techHome");
  const { data: appointments, isLoading } = useTechAppointments(techId);

  if (isLoading) return null;

  const now = new Date();
  const todayAppts = (appointments ?? [])
    .filter((a) => isSameDay(a.startDateTime, now))
    .sort(
      (a, b) =>
        new Date(a.startDateTime).getTime() -
        new Date(b.startDateTime).getTime()
    );

  if (todayAppts.length === 0) return null;

  const preview = todayAppts.slice(0, 3);

  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarDays
            className="h-4 w-4 text-slate-700"
            strokeWidth={1.5}
          />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
            {t("todayAppointments")}
          </h2>
          <span className="rounded-lg bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-700">
            {todayAppts.length}
          </span>
        </div>
        <Link
          href="/tech/appointments"
          className="flex items-center gap-0.5 text-xs font-medium text-teal-700 hover:brightness-90"
        >
          {t("viewAll")}
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="flex flex-col gap-2">
        {preview.map((appt) => (
          <div
            key={appt._id}
            className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5"
          >
            <div className="shrink-0 text-right">
              <p className="text-sm font-medium text-slate-900">
                {formatTime(appt.startDateTime)}
              </p>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-900">
                {appt.customer?.displayName ?? appt.title}
              </p>
              {appt.vehicle?.name && (
                <div className="flex items-center gap-1">
                  <p className="min-w-0 truncate text-xs text-slate-700">
                    {appt.vehicle.name}
                  </p>
                  {appt.vehicle.vehicleId ? (
                    <RepairGuideTrigger
                      shopVehicleId={appt.vehicle.vehicleId}
                      vehicleDisplayName={appt.vehicle.name}
                      className="h-6 w-6 shrink-0 text-teal-700"
                    />
                  ) : null}
                </div>
              )}
              {appt.address?.fullAddress && (
                <div className="mt-0.5 flex items-center gap-1">
                  <MapPin className="h-3 w-3 shrink-0 text-slate-400" strokeWidth={1.5} />
                  <p className="min-w-0 truncate text-xs text-slate-400">
                    {appt.address.fullAddress}
                  </p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
