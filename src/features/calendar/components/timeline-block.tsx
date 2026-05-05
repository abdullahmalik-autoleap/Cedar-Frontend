"use client";

import { parseISO, format } from "date-fns";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { useTranslations } from "next-intl";
import { Building2, Globe, GripVertical, Phone as PhoneIcon } from "lucide-react";
import type { Appointment, Tech } from "@/features/calendar/types";
import {
  CALENDAR_DND_APPOINTMENT_TYPE,
  type CalendarAppointmentDragData,
} from "@/features/calendar/lib/calendar-dnd-data";
import { HoverCopyValue } from "@/shared/components/ui/hover-copy-value";
import {
  normalizeStatus,
  STATUS_CONFIG,
  getVehicleLabel,
  getCustomerName,
  formatDuration,
  getAppointmentDuration,
  parseAppointmentColor,
} from "@/features/calendar/lib/timeline-utils";
import {
  calendarAppointmentCustomerNameClass,
  calendarAppointmentVehicleLineClass,
  calendarLicensePlatePillClass,
} from "@/features/calendar/lib/calendar-appointment-card-classes";

interface TimelineBlockProps {
  appointment: Appointment;
  techs?: Tech[];
  heightPct: number;
  isPinned?: boolean;
  variant?: "day" | "week";
  /** Full-day "Off" block drawn behind real appointments (week + day views). */
  dayOffBackdrop?: boolean;
  /** When true, show a drag handle to move the appointment between columns/days (calendar DnD). */
  appointmentDragEnabled?: boolean;
  onHover?: (appt: Appointment, rect: DOMRect) => void;
  onHoverEnd?: () => void;
  onClick?: (appt: Appointment, rect: DOMRect) => void;
  onDoubleClick?: (appt: Appointment, rect: DOMRect) => void;
}

export function TimelineBlock({
  appointment,
  techs,
  heightPct,
  isPinned,
  variant = "day",
  dayOffBackdrop = false,
  appointmentDragEnabled = false,
  onHover,
  onHoverEnd,
  onClick,
  onDoubleClick,
}: TimelineBlockProps) {
  const t = useTranslations("calendar");
  const dragAllowed = Boolean(
    appointmentDragEnabled && !dayOffBackdrop && appointment.vehicle?.vehicleId
  );

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `calendar-appt-${appointment._id}`,
    disabled: !dragAllowed,
    data: {
      type: CALENDAR_DND_APPOINTMENT_TYPE,
      appointment,
    } satisfies CalendarAppointmentDragData,
  });
  const status = normalizeStatus(appointment.status);
  const config = STATUS_CONFIG[status];
  const customColor = parseAppointmentColor(appointment.color);
  const customerName = getCustomerName(appointment);
  const vehicleLabel = getVehicleLabel(appointment.vehicle);
  const duration = getAppointmentDuration(appointment);
  const startTime = format(parseISO(appointment.startDateTime), "h:mm a");
  const endTime = format(parseISO(appointment.endDateTime), "h:mm a");

  const assignedTechs = (appointment.techs || [])
    .map((at) => {
      const tech = techs?.find((t) => t._id === at.techId);
      return tech ? tech.initials : at.techName?.substring(0, 2).toUpperCase();
    })
    .filter(Boolean);

  const services = (appointment.serviceCategories || [])
    .filter((sc) => !sc.isHidden)
    .map((sc) => sc.name);

  const isFleet = appointment.customer?.isFleetCustomer;
  const concern = appointment.notes || appointment.description;
  const licensePlate = appointment.vehicle?.licensePlateNo?.replace(/[[\]()]/g, "").trim();
  const sourceIcon = appointment.source === "bookingLink" || appointment.source === "online"
    ? "web" : appointment.source === "phone" ? "phone" : null;

  const isWeek = variant === "week";
  const isCompact = heightPct < 6;
  const isTiny = heightPct < 4;
  const isWeekTall = isWeek && heightPct >= 10;

  /** Week view: left stripe + subtle tinted fill (status or custom hex) for card separation. */
  const weekStripeStyle = customColor
    ? { backgroundColor: customColor.stripe }
    : undefined;
  const weekStripeClass = customColor ? "" : config.stripe;

  function handleMouseEnter(e: React.MouseEvent<HTMLDivElement>) {
    onHover?.(appointment, e.currentTarget.getBoundingClientRect());
  }

  function handleClick(e: React.MouseEvent<HTMLDivElement>) {
    e.stopPropagation();
    onClick?.(appointment, e.currentTarget.getBoundingClientRect());
  }

  function handleDoubleClick(e: React.MouseEvent<HTMLDivElement>) {
    e.stopPropagation();
    onDoubleClick?.(appointment, e.currentTarget.getBoundingClientRect());
  }

  if (dayOffBackdrop) {
    return (
      <div
        className={`
          group relative flex h-full overflow-hidden rounded-md cursor-pointer
          border border-zinc-300/90 dark:border-zinc-600/80
          bg-zinc-100 dark:bg-zinc-950
          ring-1 ring-inset ring-black/[0.06] dark:ring-white/[0.08]
          shadow-sm transition-shadow hover:shadow
        `}
        style={{ borderLeftColor: "transparent" }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={onHoverEnd}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 dark:hidden opacity-50"
          style={{
            backgroundImage: `repeating-linear-gradient(
              -42deg,
              transparent,
              transparent 5px,
              rgba(0, 0, 0, 0.07) 5px,
              rgba(0, 0, 0, 0.07) 10px
            )`,
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 hidden dark:block opacity-40"
          style={{
            backgroundImage: `repeating-linear-gradient(
              -42deg,
              transparent,
              transparent 5px,
              rgba(255, 255, 255, 0.06) 5px,
              rgba(255, 255, 255, 0.06) 10px
            )`,
          }}
        />
        <div className="relative z-[1] flex min-h-0 w-full">
          <div className="w-1.5 shrink-0 rounded-l-md bg-zinc-400 dark:bg-zinc-600" />
          <div className="flex-1 min-w-0 px-2 py-1 pointer-events-none">
            <span className="text-[10px] font-medium text-zinc-600 dark:text-zinc-400 truncate block">
              {t("dayOffTimeBlock")}
            </span>
          </div>
        </div>
      </div>
    );
  }

  const borderClasses = isWeek
    ? isPinned
      ? "border-teal-500 dark:border-teal-400 ring-1 ring-teal-500/30 dark:ring-teal-400/30 shadow-md z-20"
      : "border-white/20 dark:border-gray-600/30 shadow-sm"
    : isPinned
      ? "border-teal-500 dark:border-teal-400 ring-1 ring-teal-500/30 dark:ring-teal-400/30 shadow-md z-20"
      : "border-gray-200/60 dark:border-gray-700/50";

  const bgClasses = isWeek
    ? customColor
      ? "bg-white dark:bg-zinc-800"
      : config.weekBg
    : customColor
      ? ""
      : config.bg;

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      className={`
        group relative flex h-full overflow-hidden rounded-md border
        ${borderClasses}
        ${bgClasses} cursor-pointer
        transition-shadow hover:shadow-md hover:z-20
      `}
      style={{
        borderLeftColor: "transparent",
        ...(!isWeek && customColor ? { backgroundColor: customColor.bg } : {}),
        transform: dragAllowed ? CSS.Translate.toString(transform) : undefined,
        opacity: dragAllowed && isDragging ? 0.55 : 1,
        zIndex: dragAllowed && isDragging ? 40 : undefined,
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={onHoverEnd}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
    >
      {dragAllowed ? (
        <button
          type="button"
          className="absolute bottom-0.5 left-0.5 z-30 flex h-6 w-6 cursor-grab touch-none items-center justify-center rounded-full bg-white/90 text-slate-500 shadow-sm ring-1 ring-slate-200/80 active:cursor-grabbing dark:bg-[#111827] dark:text-slate-300 dark:ring-[#243044]"
          aria-label={t("dragAppointmentHandle")}
          onClick={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
          {...listeners}
        >
          <GripVertical className="h-3.5 w-3.5" strokeWidth={1.5} />
        </button>
      ) : null}
      <div
        className={`${isWeek ? "w-1.5" : "w-1"} shrink-0 rounded-l-md ${isWeek ? weekStripeClass : customColor ? "" : config.stripe}`}
        style={isWeek ? weekStripeStyle : customColor ? { backgroundColor: customColor.stripe } : undefined}
      />

      <div
        className={`flex-1 min-w-0 ${isWeek && isTiny ? "px-1.5 py-0.5" : "px-2 py-1"}`}
      >
        {isWeek && isTiny ? (
          <div className="flex items-center gap-1 min-w-0 w-full h-full">
            {isFleet && <Building2 className="w-2.5 h-2.5 text-blue-500 dark:text-blue-400 shrink-0" />}
            <span className="text-[9px] font-semibold text-gray-900 dark:text-gray-100 truncate min-w-0 leading-tight">
              {customerName}
            </span>
          </div>
        ) : isWeekTall ? (
          <>
            <div className="flex items-center gap-1.5 min-w-0 w-full">
              {isFleet && <Building2 className="w-3 h-3 text-blue-500 dark:text-blue-400 shrink-0" />}
              <span className={`${calendarAppointmentCustomerNameClass} flex-1 min-w-0`}>
                {customerName}
              </span>
              <span className="text-[10px] text-gray-500 dark:text-gray-400 shrink-0 font-mono tabular-nums">
                {startTime}
              </span>
            </div>
            {vehicleLabel && (
              <div className={`${calendarAppointmentVehicleLineClass} mt-0.5 truncate`}>
                {vehicleLabel}
              </div>
            )}
          </>
        ) : isWeek ? (
          <div className="flex items-center gap-1.5 min-w-0 w-full">
            {isFleet && <Building2 className="w-3 h-3 text-blue-500 dark:text-blue-400 shrink-0" />}
            <span className={`${calendarAppointmentCustomerNameClass} flex-1 min-w-0`}>
              {customerName}
            </span>
            <span className="text-[10px] text-gray-500 dark:text-gray-400 shrink-0 font-mono tabular-nums">
              {startTime}
            </span>
          </div>
        ) : isTiny ? (
          <div className="flex items-center gap-1.5 min-w-0 w-full">
            {isFleet && <Building2 className="w-3 h-3 text-blue-500 dark:text-blue-400 shrink-0" />}
            <span className={`${calendarAppointmentCustomerNameClass} flex-1`}>
              {customerName}
            </span>
            <span className="text-[10px] text-gray-500 dark:text-gray-400 shrink-0 font-mono tabular-nums">
              {startTime}
            </span>
          </div>
        ) : isCompact ? (
          <>
            <div className="flex items-center justify-between gap-1.5 min-w-0 w-full">
              <div className="flex min-w-0 flex-1 items-center gap-1 overflow-hidden">
                {isFleet && <Building2 className="w-3 h-3 shrink-0 text-blue-500 dark:text-blue-400" />}
                <span className={calendarAppointmentCustomerNameClass}>
                  {customerName}
                </span>
              </div>
              <span className="shrink-0 text-[10px] font-mono tabular-nums text-gray-500 dark:text-gray-400">
                {startTime}
              </span>
            </div>
            {vehicleLabel && (
              <div className={`${calendarAppointmentVehicleLineClass} mt-0.5`}>
                {vehicleLabel}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="flex w-full min-w-0 items-center justify-between gap-1.5">
              <div className="flex min-w-0 flex-1 items-center gap-1 overflow-hidden">
                {isFleet && <Building2 className="w-3 h-3 shrink-0 text-blue-500 dark:text-blue-400" />}
                {sourceIcon === "web" && <Globe className="w-2.5 h-2.5 shrink-0 text-gray-400 dark:text-gray-500" />}
                {sourceIcon === "phone" && <PhoneIcon className="w-2.5 h-2.5 shrink-0 text-gray-400 dark:text-gray-500" />}
                <span className={calendarAppointmentCustomerNameClass}>
                  {customerName}
                </span>
              </div>
              <span className="shrink-0 text-[10px] font-mono tabular-nums text-gray-500 dark:text-gray-400">
                {startTime} – {endTime}
              </span>
            </div>

            <div className="flex min-w-0 items-center gap-1.5 mt-0.5">
              {vehicleLabel && (
                <span className={calendarAppointmentVehicleLineClass}>
                  {vehicleLabel}
                </span>
              )}
              {licensePlate && (
                <span className={calendarLicensePlatePillClass}>
                  <HoverCopyValue
                    value={licensePlate}
                    buttonClassName="h-4 w-4"
                    valueClassName="max-w-[80px]"
                  />
                </span>
              )}
            </div>

            {concern && (
              <div className="text-[9px] text-gray-500 dark:text-gray-400 truncate mt-0.5 italic">
                {concern}
              </div>
            )}

            <div className="flex items-center gap-1.5 mt-1 flex-wrap">
              {services.slice(0, 2).map((s) => (
                <span
                  key={s}
                  className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-medium bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                >
                  {s}
                </span>
              ))}
              {services.length > 2 && (
                <span className="text-[9px] text-gray-400 dark:text-gray-500">
                  +{services.length - 2}
                </span>
              )}
            </div>

            <div className="flex items-center justify-between mt-1.5">
              <div className="flex items-center gap-1">
                {assignedTechs.map((initials, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-200 dark:bg-gray-700 text-[8px] font-bold text-gray-700 dark:text-gray-300 uppercase"
                  >
                    {initials}
                  </span>
                ))}
                <span className="text-[9px] text-gray-400 dark:text-gray-500 font-mono ml-1">
                  {formatDuration(duration)}
                </span>
              </div>

              {appointment.estimate?.code && (
                <span className="text-[9px] font-mono text-gray-400 dark:text-gray-500">
                  #{appointment.estimate.code}
                </span>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
