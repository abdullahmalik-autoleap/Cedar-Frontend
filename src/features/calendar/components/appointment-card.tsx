"use client";

import { format, parseISO } from "date-fns";
import type { Appointment } from "@/features/calendar/types";

interface AppointmentCardProps {
  appointment: Appointment;
  compact?: boolean;
  minimal?: boolean;
}

export function AppointmentCard({ appointment, compact, minimal }: AppointmentCardProps) {
  const bgColor = appointment.color || "#0E7169";
  const startTime = format(parseISO(appointment.startDateTime), "h:mm a");
  const customerName = appointment.customer?.displayName
    || appointment.customer?.fullName
    || appointment.title
    || "";

  if (minimal) {
    return (
      <div
        className="rounded px-1.5 py-0.5 text-[10px] font-medium text-white truncate"
        style={{ backgroundColor: bgColor }}
      >
        {startTime} {customerName}
      </div>
    );
  }

  if (compact) {
    return (
      <div
        className="rounded-md px-1.5 py-1 text-white h-full overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
        style={{ backgroundColor: bgColor }}
      >
        <div className="text-[10px] font-semibold truncate">{customerName}</div>
        <div className="text-[9px] opacity-80 font-mono">{startTime}</div>
        {appointment.vehicle && (
          <div className="text-[9px] opacity-70 truncate">{appointment.vehicle.name}</div>
        )}
      </div>
    );
  }

  return (
    <div
      className="rounded-lg px-2 py-1.5 text-white h-full overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
      style={{ backgroundColor: bgColor }}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold truncate">{customerName}</span>
        <span className="text-[10px] font-mono opacity-80 ml-1 shrink-0">{startTime}</span>
      </div>
      {appointment.vehicle && (
        <div className="text-[10px] opacity-80 truncate mt-0.5">{appointment.vehicle.name}</div>
      )}
      {appointment.estimate?.code && (
        <div className="text-[10px] font-mono opacity-70 mt-0.5">#{appointment.estimate.code}</div>
      )}
    </div>
  );
}
