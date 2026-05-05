"use client"; // Client: uses hooks for tech appointment data

import { CalendarDays, MessageSquare } from "lucide-react";
import { useTranslations } from "next-intl";

import { useTechAppointments } from "../hooks/use-tech-appointments";

import { RepairGuideTrigger } from "../../repair-guide/components/repair-guide-trigger";

// ── Types ────────────────────────────────────────────

interface AppointmentListProps {
  techId: string;
}

// ── Component ────────────────────────────────────────

export const AppointmentList = ({ techId }: AppointmentListProps) => {
  const t = useTranslations("techAppointments");
  const { data: appointments, isLoading, isError, refetch } =
    useTechAppointments(techId);

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-teal-700" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="py-8 text-center">
        <p className="text-sm text-slate-700">
          {t("loadError")}
        </p>
        <button
          onClick={() => refetch()}
          className="mt-2 text-sm font-medium text-teal-700 hover:brightness-90"
        >
          {t("retry")}
        </button>
      </div>
    );
  }

  if (!appointments || appointments.length === 0) {
    return (
      <div className="py-8 text-center">
        <CalendarDays className="mx-auto h-8 w-8 text-slate-300" />
        <p className="mt-2 text-sm text-slate-400">
          {t("noAppointments")}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 p-4">
      {appointments.map((appt) => (
        <div
          key={appt._id}
          className="rounded-lg border border-slate-200 bg-white p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-base font-medium text-slate-900">
                {appt.customer?.displayName ?? appt.title}
              </p>
              {appt.vehicle && (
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
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-slate-900">
                {new Date(appt.startDateTime).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
              <p className="text-xs text-slate-400">
                {new Date(appt.startDateTime).toLocaleDateString()}
              </p>
            </div>
          </div>

          {appt.notes && (
            <div className="mt-2 flex items-start gap-1.5 border-t border-slate-200 pt-2">
              <MessageSquare className="mt-0.5 h-3 w-3 shrink-0 text-slate-700" />
              <p className="text-xs text-slate-700">
                {appt.notes}
              </p>
            </div>
          )}

          <div className="mt-2">
            <span
              className={`rounded-lg px-2 py-0.5 text-[10px] font-semibold ${
                appt.status === "scheduled"
                  ? "bg-blue-50 text-blue-700"
                  : appt.status === "completed"
                    ? "bg-green-50 text-green-700"
                    : "bg-slate-50 text-slate-700"
              }`}
            >
              {appt.status}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};
