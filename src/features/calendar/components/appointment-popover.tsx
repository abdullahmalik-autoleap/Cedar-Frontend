"use client";

import { createPortal } from "react-dom";
import { format, parseISO } from "date-fns";
import { useTranslations } from "next-intl";
import { Phone, Mail, Car, Wrench, User, Clock, Hash, X, Building2, Globe, MessageSquare } from "lucide-react";
import type { Appointment, Tech } from "@/features/calendar/types";
import { HoverCopyValue } from "@/shared/components/ui/hover-copy-value";
import {
  normalizeStatus,
  STATUS_CONFIG,
  getVehicleLabel,
  getCustomerName,
  formatDuration,
  getAppointmentDuration,
} from "@/features/calendar/lib/timeline-utils";

interface AppointmentPopoverProps {
  appointment: Appointment;
  anchorRect: DOMRect;
  techs?: Tech[];
  pinned?: boolean;
  onClose?: () => void;
  /** When pinned, clicking the body (not the close control) invokes this — e.g. open day view. */
  onContentClick?: () => void;
  companyId?: string | null;
  shopId?: string | null;
}

export function AppointmentPopover({
  appointment,
  anchorRect,
  techs,
  pinned,
  onClose,
  onContentClick,
  companyId,
  shopId,
}: AppointmentPopoverProps) {
  const t = useTranslations("calendar");
  const status = normalizeStatus(appointment.status);
  const config = STATUS_CONFIG[status];
  const customerName = getCustomerName(appointment);
  const vehicleLabel = getVehicleLabel(appointment.vehicle);
  const duration = getAppointmentDuration(appointment);
  const startTime = format(parseISO(appointment.startDateTime), "h:mm a");
  const endTime = format(parseISO(appointment.endDateTime), "h:mm a");
  const dateLabel = format(parseISO(appointment.startDateTime), "EEEE, MMM d");

  const assignedTechs = (appointment.techs || [])
    .map((at) => {
      const tech = techs?.find((t) => t._id === at.techId);
      return tech
        ? `${tech.firstName} ${tech.lastName}`
        : at.techName;
    })
    .filter(Boolean);

  const services = (appointment.serviceCategories || [])
    .filter((sc) => !sc.isHidden);
  const concernNotes: string[] = [];
  const fallbackConcern = (appointment.notes ?? appointment.description ?? "").trim();

  const left = anchorRect.right + 8;
  const fitsRight = left + 320 < window.innerWidth;
  const popoverLeft = fitsRight ? left : anchorRect.left - 328;
  const popoverTop = Math.min(
    Math.max(anchorRect.top - 40, 8),
    window.innerHeight - 400
  );

  return createPortal(
    <div
      className={`fixed z-[9999] w-80 rounded-xl border shadow-xl ${
        pinned
          ? "border-teal-300 dark:border-teal-600 bg-white dark:bg-gray-900"
          : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 pointer-events-none"
      }`}
      style={{ left: popoverLeft, top: popoverTop }}
    >
      {/* Status banner */}
      <div className={`flex items-center gap-2 px-4 py-2 rounded-t-xl ${config.bg}`}>
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${config.badge}`}>
          {t(config.labelKey)}
        </span>
        <span className="text-[10px] text-gray-500 dark:text-gray-400 ml-auto font-mono">
          {dateLabel}
        </span>
        {pinned && onClose && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="ml-1 inline-flex h-6 w-6 items-center justify-center rounded-lg border border-transparent text-gray-400 transition-colors hover:bg-gray-200 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div
        className={`p-4 space-y-3 ${pinned && onContentClick ? "cursor-pointer hover:bg-slate-50/80 dark:hover:bg-gray-800/40 rounded-b-xl transition-colors" : ""}`}
        onClick={
          pinned && onContentClick
            ? () => onContentClick()
            : undefined
        }
        role={pinned && onContentClick ? "button" : undefined}
        tabIndex={pinned && onContentClick ? 0 : undefined}
        onKeyDown={
          pinned && onContentClick
            ? (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onContentClick();
                }
              }
            : undefined
        }
      >
        {/* Customer */}
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-bold text-gray-900 dark:text-gray-100">{customerName}</span>
            {appointment.customer?.isFleetCustomer && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                <Building2 className="w-2.5 h-2.5" />
                {appointment.customer.companyName || "Fleet"}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 mt-1">
            {appointment.customer?.phone && (
              <span className="flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400">
                <Phone className="w-3 h-3" />
                {appointment.customer.phone}
              </span>
            )}
            {appointment.customer?.email && (
              <span className="flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400 truncate">
                <Mail className="w-3 h-3" />
                {appointment.customer.email}
              </span>
            )}
          </div>
        </div>

        {/* Time + source */}
        <div className="flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300">
          <Clock className="w-3.5 h-3.5 text-gray-400" />
          <span className="font-mono">{startTime} – {endTime}</span>
          <span className="text-gray-400 dark:text-gray-500">({formatDuration(duration)})</span>
          {appointment.source && (
            <span className="ml-auto flex items-center gap-1 text-[10px] text-gray-400 dark:text-gray-500">
              {(appointment.source === "bookingLink" || appointment.source === "online") && <Globe className="w-3 h-3" />}
              {appointment.source === "phone" && <Phone className="w-3 h-3" />}
              {appointment.source}
            </span>
          )}
        </div>

        {/* Vehicle */}
        {vehicleLabel && (
          <div className="flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300">
            <Car className="w-3.5 h-3.5 text-gray-400" />
            <span>{vehicleLabel}</span>
            {appointment.vehicle?.licensePlateNo && (
              <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-mono text-gray-400 dark:bg-gray-800 dark:text-gray-500">
                <HoverCopyValue
                  value={appointment.vehicle.licensePlateNo.replace(/[[\]()]/g, "").trim()}
                  buttonClassName="h-4 w-4"
                  valueClassName="max-w-[84px]"
                />
              </span>
            )}
          </div>
        )}

        {/* Customer concerns / Notes — shown prominently above services */}
        {(concernNotes.length > 0 || fallbackConcern.length > 0) && (
          <div className="rounded-lg bg-amber-50 dark:bg-amber-900/15 border border-amber-200/60 dark:border-amber-700/30 px-3 py-2">
            <div className="flex items-center gap-1.5 text-[10px] font-medium text-amber-700 dark:text-amber-400 uppercase tracking-wide mb-1">
              <MessageSquare className="w-3 h-3" />
              {t("customerConcerns")}
            </div>
            {concernNotes.length > 0 ? (
              <ul className="space-y-0.5">
                {concernNotes.slice(0, 4).map((note, index) => (
                  <li
                    key={`${appointment._id}-concern-${index}`}
                    className="text-[11px] text-gray-700 dark:text-gray-300 leading-relaxed line-clamp-2"
                  >
                    {note}
                  </li>
                ))}
                {concernNotes.length > 4 ? (
                  <li className="text-[10px] text-gray-500 dark:text-gray-400">
                    +{concernNotes.length - 4} more
                  </li>
                ) : null}
              </ul>
            ) : (
              <p className="text-[11px] text-gray-700 dark:text-gray-300 leading-relaxed line-clamp-4">
                {fallbackConcern}
              </p>
            )}
          </div>
        )}

        {/* Services */}
        {services.length > 0 && (
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
              <Wrench className="w-3 h-3" />
              {t("services")}
            </div>
            <div className="flex flex-wrap gap-1">
              {services.map((sc) => (
                <span
                  key={sc.name}
                  className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                >
                  {sc.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Techs */}
        {assignedTechs.length > 0 && (
          <div className="flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300">
            <User className="w-3.5 h-3.5 text-gray-400" />
            <span>{assignedTechs.join(", ")}</span>
          </div>
        )}

        {/* Estimate + Type */}
        <div className="flex items-center gap-3">
          {appointment.estimate?.code && (
            <div className="flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300">
              <Hash className="w-3.5 h-3.5 text-gray-400" />
              <span className="font-mono">EST-{appointment.estimate.code}</span>
            </div>
          )}
          {appointment.apptType && (
            <span className="text-[10px] font-medium text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded">
              {appointment.apptType}
            </span>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
