"use client";

/**
 * Large component: multi-lane day grid + cookie-persisted widths + tech columns stay together
 * (documented exception to the ~200-line guideline in frontend rules).
 */

import { useMemo, useRef, useEffect, useCallback, useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  format,
  parseISO,
  isToday,
  differenceInMinutes,
} from "date-fns";
import { useTranslations } from "next-intl";
import type { Appointment, Tech, CalendarSettings } from "@/features/calendar/types";
import {
  CALENDAR_DND_DAY_COLUMN_TYPE,
  type CalendarDayColumnDropData,
} from "@/features/calendar/lib/calendar-dnd-data";
import {
  layoutAppointmentsForTechColumn,
  normalizeStatus,
  STATUS_CONFIG,
  capacityColor,
  type PositionedBlock,
  type AppointmentStatus,
} from "@/features/calendar/lib/timeline-utils";
import {
  getWorkingHoursForDay,
  CALENDAR_APPOINTMENT_POPOVER_HOVER_DELAY_MS,
} from "@/features/calendar/lib/calendar-utils";
import { TimelineBlock } from "./timeline-block";
import { AppointmentPopover } from "./appointment-popover";

interface DayViewRedesignProps {
  currentDate: Date;
  appointments: Appointment[];
  techs: Tech[];
  calendarSettings: CalendarSettings[];
  loading: boolean;
  onEmptySlotClick?: (date: Date, startTime: string, endTime: string, techId?: string) => void;
  onAppointmentDoubleClick?: (appointment: Appointment) => void;
  companyId?: string | null;
  shopId?: string | null;
  dismissPreviewSignal?: number;
  /** Enables drag-and-drop move between technician columns (requires parent DndContext). */
  appointmentDragEnabled?: boolean;
}

interface TechColumn {
  id: string;
  label: string;
  initials: string;
  isUnassigned: boolean;
  clockedIn: boolean;
  appointments: Appointment[];
  blocks: PositionedBlock[];
  scheduledMinutes: number;
  availableMinutes: number;
  capacityPct: number;
}

const COOKIE_KEY = "al_unassigned_col_width";
const DEFAULT_UNASSIGNED_WIDTH = 180;
const MIN_UNASSIGNED_WIDTH = 100;
const MAX_UNASSIGNED_WIDTH = 400;

function readCookieWidth(): number {
  if (typeof document === "undefined") return DEFAULT_UNASSIGNED_WIDTH;
  const match = document.cookie.match(new RegExp(`(?:^|; )${COOKIE_KEY}=(\\d+)`));
  if (!match) return DEFAULT_UNASSIGNED_WIDTH;
  const v = parseInt(match[1] ?? "0", 10);
  return Math.max(MIN_UNASSIGNED_WIDTH, Math.min(MAX_UNASSIGNED_WIDTH, v));
}

function writeCookieWidth(px: number) {
  document.cookie = `${COOKIE_KEY}=${px}; max-age=31536000; path=/; SameSite=Lax`;
}

const CAPACITY_COLORS = {
  green: {
    bar: "bg-emerald-500 dark:bg-emerald-400",
    text: "text-emerald-600 dark:text-emerald-400",
    track: "bg-emerald-100 dark:bg-emerald-900/30",
  },
  amber: {
    bar: "bg-amber-500 dark:bg-amber-400",
    text: "text-amber-600 dark:text-amber-400",
    track: "bg-amber-100 dark:bg-amber-900/30",
  },
  red: {
    bar: "bg-red-500 dark:bg-red-400",
    text: "text-red-600 dark:text-red-400",
    track: "bg-red-100 dark:bg-red-900/30",
  },
};

export function DayViewRedesign({
  currentDate,
  appointments,
  techs,
  calendarSettings,
  loading,
  onEmptySlotClick,
  onAppointmentDoubleClick,
  companyId,
  shopId,
  dismissPreviewSignal,
  appointmentDragEnabled = false,
}: DayViewRedesignProps) {
  const t = useTranslations("calendar");
  const scrollRef = useRef<HTMLDivElement>(null);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [hoveredAppt, setHoveredAppt] = useState<{
    appointment: Appointment;
    rect: DOMRect;
  } | null>(null);
  const [pinnedAppt, setPinnedAppt] = useState<{
    appointment: Appointment;
    rect: DOMRect;
  } | null>(null);

  const wh = useMemo(
    () => getWorkingHoursForDay(currentDate.getDay(), calendarSettings),
    [currentDate, calendarSettings]
  );

  const dayStart = wh.isOpen ? wh.startHour : 8;
  const nominalEnd = wh.isOpen ? wh.endHour : 18;

  const hasOverflow = useMemo(() => {
    return appointments.some((a) => {
      const d = parseISO(a.startDateTime);
      if (
        d.getFullYear() !== currentDate.getFullYear() ||
        d.getMonth() !== currentDate.getMonth() ||
        d.getDate() !== currentDate.getDate()
      ) return false;
      const endH = parseISO(a.endDateTime).getHours() + parseISO(a.endDateTime).getMinutes() / 60;
      return endH > nominalEnd;
    });
  }, [appointments, currentDate, nominalEnd]);

  const dayEnd = hasOverflow ? nominalEnd + 1 : nominalEnd;
  const totalHours = dayEnd - dayStart;

  const dayAppts = useMemo(
    () =>
      appointments.filter((a) => {
        const d = parseISO(a.startDateTime);
        return (
          d.getFullYear() === currentDate.getFullYear() &&
          d.getMonth() === currentDate.getMonth() &&
          d.getDate() === currentDate.getDate()
        );
      }),
    [appointments, currentDate]
  );

  const { techCols, unassignedCol } = useMemo(() => {
    const availableMinutes = (dayEnd - dayStart) * 60;

    const cols: TechColumn[] = techs.map((tech) => {
      const techAppts = dayAppts.filter(
        (a) => a.techs && a.techs.length > 0 && a.techs.some((at) => at.techId === tech._id)
      );
      const blocks = layoutAppointmentsForTechColumn(techAppts, dayStart, dayEnd);
      let scheduled = 0;
      for (const a of techAppts) {
        scheduled += Math.max(differenceInMinutes(parseISO(a.endDateTime), parseISO(a.startDateTime)), 0);
      }
      const pct = availableMinutes > 0 ? Math.min(Math.round((scheduled / availableMinutes) * 100), 100) : 0;

      return {
        id: tech._id,
        label: `${tech.firstName} ${tech.lastName.charAt(0)}.`,
        initials: tech.initials,
        isUnassigned: false,
        clockedIn: tech.clockedIn,
        appointments: techAppts,
        blocks,
        scheduledMinutes: scheduled,
        availableMinutes,
        capacityPct: pct,
      };
    });

    const unassignedAppts = dayAppts.filter(
      (a) => !a.techs || a.techs.length === 0
    );
    let ua: TechColumn | null = null;
    if (unassignedAppts.length > 0 || techs.length === 0) {
      const blocks = layoutAppointmentsForTechColumn(unassignedAppts, dayStart, dayEnd);
      let scheduled = 0;
      for (const a of unassignedAppts) {
        scheduled += Math.max(differenceInMinutes(parseISO(a.endDateTime), parseISO(a.startDateTime)), 0);
      }
      ua = {
        id: "unassigned",
        label: t("unassigned"),
        initials: "—",
        isUnassigned: true,
        clockedIn: false,
        appointments: unassignedAppts,
        blocks,
        scheduledMinutes: scheduled,
        availableMinutes,
        capacityPct: availableMinutes > 0 ? Math.min(Math.round((scheduled / availableMinutes) * 100), 100) : 0,
      };
    }

    return { techCols: cols, unassignedCol: ua };
  }, [techs, dayAppts, dayStart, dayEnd, t]);

  const hourLabels = useMemo(() => {
    const labels: { hour: number; pct: number }[] = [];
    for (let h = dayStart; h <= dayEnd; h++) {
      labels.push({ hour: h, pct: ((h - dayStart) / totalHours) * 100 });
    }
    return labels;
  }, [dayStart, dayEnd, totalHours]);

  const statusSummary = useMemo(() => {
    const counts = new Map<AppointmentStatus, number>();
    for (const a of dayAppts) {
      const s = normalizeStatus(a.status);
      counts.set(s, (counts.get(s) || 0) + 1);
    }
    return counts;
  }, [dayAppts]);

  const totalCapacity = useMemo(() => {
    const totalAvail = (dayEnd - dayStart) * 60 * Math.max(techs.length, 1);
    let scheduled = 0;
    for (const a of dayAppts) {
      scheduled += Math.max(differenceInMinutes(parseISO(a.endDateTime), parseISO(a.startDateTime)), 0);
    }
    return totalAvail > 0 ? Math.min(Math.round((scheduled / totalAvail) * 100), 100) : 0;
  }, [dayAppts, dayStart, dayEnd, techs.length]);

  useEffect(() => {
    if (!scrollRef.current) return;
    const now = new Date();
    const currentMinutes = (now.getHours() - dayStart) * 60 + now.getMinutes();
    const totalMinutes = totalHours * 60;
    const pct = currentMinutes / totalMinutes;
    if (pct >= 0 && pct <= 1) {
      const containerHeight = scrollRef.current.scrollHeight;
      const scrollTarget = pct * containerHeight - scrollRef.current.clientHeight / 3;
      scrollRef.current.scrollTop = Math.max(0, scrollTarget);
    }
  }, [dayStart, totalHours]);

  const handleAppointmentHover = useCallback(
    (appt: Appointment, rect: DOMRect) => {
      if (pinnedAppt) return;
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = setTimeout(() => {
        setHoveredAppt({ appointment: appt, rect });
      }, CALENDAR_APPOINTMENT_POPOVER_HOVER_DELAY_MS);
    },
    [pinnedAppt]
  );
  const handleAppointmentHoverEnd = useCallback(() => {
    clearTimeout(hoverTimerRef.current);
    if (!pinnedAppt) setHoveredAppt(null);
  }, [pinnedAppt]);
  const handleAppointmentClick = useCallback(
    (appt: Appointment, rect: DOMRect) => {
      clearTimeout(hoverTimerRef.current);
      setHoveredAppt(null);
      setPinnedAppt((prev) =>
        prev?.appointment._id === appt._id ? null : { appointment: appt, rect }
      );
    },
    []
  );
  const handlePopoverClose = useCallback(() => {
    setPinnedAppt(null);
    setHoveredAppt(null);
  }, []);

  useEffect(() => {
    clearTimeout(hoverTimerRef.current);
    setPinnedAppt(null);
    setHoveredAppt(null);
  }, [dismissPreviewSignal]);

  const today = isToday(currentDate);
  const techColCount = techCols.length;
  const MIN_COL_WIDTH = 140;
  const headerScrollRef = useRef<HTMLDivElement>(null);
  const timelineGridRef = useRef<HTMLDivElement>(null);
  const scrollLockRef = useRef(false);

  const syncScroll = useCallback((source: "header" | "timeline") => {
    const header = headerScrollRef.current;
    const timelineGrid = timelineGridRef.current;
    if (!header || !timelineGrid || scrollLockRef.current) return;

    scrollLockRef.current = true;
    const left = source === "header" ? header.scrollLeft : timelineGrid.scrollLeft;
    header.scrollLeft = left;
    timelineGrid.scrollLeft = left;

    requestAnimationFrame(() => {
      scrollLockRef.current = false;
    });
  }, []);

  const [uaWidth, setUaWidth] = useState(() => readCookieWidth());
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartWidthRef = useRef(0);

  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isDraggingRef.current = true;
    dragStartXRef.current = e.clientX;
    dragStartWidthRef.current = uaWidth;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";

    const onMove = (ev: MouseEvent) => {
      if (!isDraggingRef.current) return;
      const delta = ev.clientX - dragStartXRef.current;
      const next = Math.max(MIN_UNASSIGNED_WIDTH, Math.min(MAX_UNASSIGNED_WIDTH, dragStartWidthRef.current + delta));
      setUaWidth(next);
    };
    const onUp = () => {
      isDraggingRef.current = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
      setUaWidth((w) => { writeCookieWidth(w); return w; });
    };
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  }, [uaWidth]);

  if (loading) {
    return (
      <div className="flex flex-col h-full">
        <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
          <div className="h-4 w-48 rounded bg-gray-200 dark:bg-gray-800 animate-pulse" />
        </div>
        <div className="flex flex-1 min-h-0">
          <div className="w-12 shrink-0 border-r border-gray-200 dark:border-gray-700">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="h-14 pr-2 flex items-start justify-end">
                <div className="h-2 w-6 rounded bg-gray-200 dark:bg-gray-800 animate-pulse" />
              </div>
            ))}
          </div>
          <div className="flex-1 grid" style={{ gridTemplateColumns: `repeat(${Math.max(techs.length, 3)}, 1fr)` }}>
            {Array.from({ length: Math.max(techs.length, 3) }).map((_, i) => (
              <div key={i} className="border-r border-gray-100 dark:border-gray-800 last:border-r-0">
                <div className="p-3 border-b border-gray-200 dark:border-gray-700 space-y-2">
                  <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-800 animate-pulse mx-auto" />
                  <div className="h-2 w-16 rounded bg-gray-200 dark:bg-gray-800 animate-pulse mx-auto" />
                  <div className="h-1.5 w-full rounded bg-gray-100 dark:bg-gray-800 animate-pulse" />
                </div>
                <div className="p-2 space-y-2">
                  {Array.from({ length: 2 }).map((_, j) => (
                    <div key={j} className="h-20 rounded-md bg-gray-100 dark:bg-gray-800/50 animate-pulse" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full relative">
      {/* Day summary bar */}
      <div className="flex items-center gap-4 px-4 py-1.5 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shrink-0">
        <div className="flex items-center gap-2">
          <div
            className={`text-sm font-bold ${
              today
                ? "px-2.5 py-0.5 rounded-full bg-teal-700 dark:bg-teal-600 text-white"
                : "text-gray-900 dark:text-gray-100"
            }`}
          >
            {format(currentDate, "EEEE, MMM d")}
          </div>
          {!wh.isOpen && (
            <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">{t("closed")}</span>
          )}
        </div>

        {wh.isOpen && (
          <>
            <div className="h-4 w-px bg-gray-200 dark:bg-gray-700" />

            <div className="flex items-center gap-2">
              <span className="text-[11px] text-gray-500 dark:text-gray-400">
                {t("totalToday", { count: dayAppts.length })}
              </span>
              <div className="flex items-center gap-1.5">
                <div className="w-16 h-1.5 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      totalCapacity >= 90
                        ? "bg-red-500 dark:bg-red-400"
                        : totalCapacity >= 70
                          ? "bg-amber-500 dark:bg-amber-400"
                          : "bg-emerald-500 dark:bg-emerald-400"
                    }`}
                    style={{ width: `${totalCapacity}%` }}
                  />
                </div>
                <span
                  className={`text-[10px] font-semibold tabular-nums ${
                    totalCapacity >= 90
                      ? "text-red-600 dark:text-red-400"
                      : totalCapacity >= 70
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-emerald-600 dark:text-emerald-400"
                  }`}
                >
                  {totalCapacity}%
                </span>
              </div>
            </div>

            <div className="h-4 w-px bg-gray-200 dark:bg-gray-700" />

            <div className="flex items-center gap-1.5 flex-wrap">
              {(
                ["scheduled", "checked-in", "in-progress", "complete", "no-show", "cancelled"] as AppointmentStatus[]
              ).map((s) => {
                const count = statusSummary.get(s);
                if (!count) return null;
                const cfg = STATUS_CONFIG[s];
                return (
                  <span
                    key={s}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${cfg.badge}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${cfg.stripe}`} />
                    {count} {t(cfg.labelKey)}
                  </span>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Sticky tech header row */}
      <div className="flex shrink-0 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 z-10">
        <div className="w-12 shrink-0 border-r border-gray-200 dark:border-gray-700" />

        {/* Unassigned column header (fixed width, resizable) */}
        {unassignedCol && (
          <>
            <div
              className="shrink-0 border-r border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/50"
              style={{ width: uaWidth }}
            >
              <TechColumnHeader col={unassignedCol} t={t} />
            </div>
            <div
              className="shrink-0 w-1 cursor-col-resize hover:bg-teal-500/30 active:bg-teal-500/50 transition-colors border-r border-gray-200 dark:border-gray-700"
              onMouseDown={handleResizeStart}
            />
          </>
        )}

        {/* Tech column headers (scrollable grid) */}
        <div
          ref={headerScrollRef}
          className="flex-1 overflow-x-auto scrollbar-none"
          onScroll={() => syncScroll("header")}
        >
          <div
            className="grid"
            style={{
              gridTemplateColumns: `repeat(${techColCount}, minmax(${MIN_COL_WIDTH}px, 1fr))`,
            }}
          >
            {techCols.map((col) => (
              <TechColumnHeader key={col.id} col={col} t={t} />
            ))}
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div ref={scrollRef} className="flex-1 flex min-h-0 overflow-y-auto">
        {/* Hour gutter */}
        <div className="w-12 shrink-0 border-r border-gray-200 dark:border-gray-700 relative">
          {hourLabels.map(({ hour, pct }) => (
            <div
              key={hour}
              className="absolute right-0 left-0 flex items-start justify-end pr-2"
              style={{ top: `${pct}%` }}
            >
              <span className="text-[10px] text-gray-400 dark:text-gray-500 font-mono -mt-1.5 select-none">
                {hour === 0 ? "12a" : hour < 12 ? `${hour}a` : hour === 12 ? "12p" : `${hour - 12}p`}
              </span>
            </div>
          ))}
        </div>

        {/* Unassigned timeline column (fixed width) */}
        {unassignedCol && (
          <>
            <TimelineColumn
              col={unassignedCol}
              currentDate={currentDate}
              techs={techs}
              today={today}
              dayStart={dayStart}
              dayEnd={dayEnd}
              nominalEnd={nominalEnd}
              totalHours={totalHours}
              hasOverflow={hasOverflow}
              hourLabels={hourLabels}
              pinnedAppt={pinnedAppt}
              onHover={handleAppointmentHover}
              onHoverEnd={handleAppointmentHoverEnd}
              onClick={handleAppointmentClick}
              onDoubleClick={(appt) => onAppointmentDoubleClick?.(appt)}
              onEmptySlotClick={onEmptySlotClick}
              style={{ width: uaWidth, minWidth: uaWidth }}
              appointmentDragEnabled={appointmentDragEnabled}
            />
            <div className="shrink-0 w-1 border-r border-gray-200 dark:border-gray-700" />
          </>
        )}

        {/* Tech timeline columns (scrollable grid) */}
        <div
          ref={timelineGridRef}
          className="flex-1 grid overflow-x-auto"
          style={{ gridTemplateColumns: `repeat(${techColCount}, minmax(${MIN_COL_WIDTH}px, 1fr))` }}
          onScroll={() => syncScroll("timeline")}
        >
          {techCols.map((col) => (
            <TimelineColumn
              key={col.id}
              col={col}
              currentDate={currentDate}
              techs={techs}
              today={today}
              dayStart={dayStart}
              dayEnd={dayEnd}
              nominalEnd={nominalEnd}
              totalHours={totalHours}
              hasOverflow={hasOverflow}
              hourLabels={hourLabels}
              pinnedAppt={pinnedAppt}
              onHover={handleAppointmentHover}
              onHoverEnd={handleAppointmentHoverEnd}
              onClick={handleAppointmentClick}
              onDoubleClick={(appt) => onAppointmentDoubleClick?.(appt)}
              onEmptySlotClick={onEmptySlotClick}
              appointmentDragEnabled={appointmentDragEnabled}
            />
          ))}
        </div>
      </div>

      {/* Popover — pinned takes priority over hovered */}
      {(pinnedAppt || hoveredAppt) && (
        <AppointmentPopover
          appointment={(pinnedAppt ?? hoveredAppt)!.appointment}
          anchorRect={(pinnedAppt ?? hoveredAppt)!.rect}
          techs={techs}
          pinned={!!pinnedAppt}
          onClose={handlePopoverClose}
          companyId={companyId}
          shopId={shopId}
        />
      )}
    </div>
  );
}

function TechColumnHeader({ col, t }: { col: TechColumn; t: ReturnType<typeof useTranslations<"calendar">> }) {
  const color = capacityColor(col.capacityPct);
  const colors = CAPACITY_COLORS[color];
  const scheduledH = Math.round((col.scheduledMinutes / 60) * 10) / 10;
  const availH = Math.round((col.availableMinutes / 60) * 10) / 10;

  return (
    <div
      className={`px-2 py-2 text-center border-r border-gray-100 dark:border-gray-800 last:border-r-0 ${
        col.isUnassigned ? "bg-gray-50/50 dark:bg-gray-900/50" : ""
      }`}
    >
      <div className="relative inline-flex">
        <div
          className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-[10px] font-bold uppercase ${
            col.isUnassigned
              ? "bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 border border-dashed border-gray-300 dark:border-gray-600"
              : "bg-slate-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
          }`}
        >
          {col.initials}
        </div>
        {!col.isUnassigned && (
          <span
            className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-gray-900 ${
              col.clockedIn
                ? "bg-emerald-500 dark:bg-emerald-400"
                : "bg-gray-300 dark:bg-gray-600"
            }`}
          />
        )}
      </div>
      <div
        className={`text-[11px] font-medium mt-1 truncate ${
          col.isUnassigned ? "text-gray-400 dark:text-gray-500" : "text-gray-700 dark:text-gray-300"
        }`}
      >
        {col.label}
      </div>
      <div className="mt-1.5 flex items-center gap-1.5 px-1">
        <div className={`flex-1 h-1.5 rounded-full ${colors.track} overflow-hidden`}>
          <div
            className={`h-full rounded-full transition-all duration-500 ${colors.bar}`}
            style={{ width: `${col.capacityPct}%` }}
          />
        </div>
        <span className={`text-[9px] font-semibold tabular-nums shrink-0 ${colors.text}`}>
          {col.appointments.length}
        </span>
      </div>
      <div className="text-[9px] text-gray-400 dark:text-gray-500 mt-0.5 font-mono tabular-nums">
        {t("techWorkload", { hours: scheduledH, total: availH })}
      </div>
    </div>
  );
}

interface TimelineColumnProps {
  col: TechColumn;
  currentDate: Date;
  techs: Tech[];
  today: boolean;
  dayStart: number;
  dayEnd: number;
  nominalEnd: number;
  totalHours: number;
  hasOverflow: boolean;
  hourLabels: { hour: number; pct: number }[];
  pinnedAppt: { appointment: Appointment; rect: DOMRect } | null;
  onHover: (appt: Appointment, rect: DOMRect) => void;
  onHoverEnd: () => void;
  onClick: (appt: Appointment, rect: DOMRect) => void;
  onDoubleClick: (appt: Appointment, rect: DOMRect) => void;
  onEmptySlotClick?: (date: Date, startTime: string, endTime: string, techId?: string) => void;
  style?: React.CSSProperties;
  appointmentDragEnabled?: boolean;
}

function TimelineColumn({
  col,
  currentDate,
  techs,
  today,
  dayStart,
  dayEnd,
  nominalEnd,
  totalHours,
  hasOverflow,
  hourLabels,
  pinnedAppt,
  onHover,
  onHoverEnd,
  onClick,
  onDoubleClick,
  onEmptySlotClick,
  style,
  appointmentDragEnabled = false,
}: TimelineColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: `day-col-${col.id}`,
    data: {
      type: CALENDAR_DND_DAY_COLUMN_TYPE,
      techKey: col.id,
    } satisfies CalendarDayColumnDropData,
    disabled: !appointmentDragEnabled,
  });

  function toTimeString(totalMinutes: number) {
    const bounded = Math.max(0, Math.min(23 * 60 + 59, totalMinutes));
    const hours = Math.floor(bounded / 60);
    const minutes = bounded % 60;
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
  }

  function handleEmptySlotClick(e: React.MouseEvent<HTMLDivElement>) {
    if (!onEmptySlotClick) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.height <= 0) return;

    const clickRatio = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const clickedMinutes = dayStart * 60 + clickRatio * totalHours * 60;
    const snappedStartMinutes = Math.round(clickedMinutes / 30) * 30;
    const startTime = toTimeString(snappedStartMinutes);
    const endTime = toTimeString(snappedStartMinutes + 60);

    onEmptySlotClick(
      currentDate,
      startTime,
      endTime,
      col.isUnassigned ? undefined : col.id
    );
  }

  return (
    <div
      ref={setNodeRef}
      className={`border-r border-gray-100 dark:border-gray-800 last:border-r-0 relative shrink-0 ${
        col.isUnassigned ? "bg-gray-50/30 dark:bg-gray-900/20" : ""
      } ${isOver ? "ring-2 ring-inset ring-teal-600/35 dark:ring-teal-500/45 z-[5]" : ""}`}
      style={style}
      onClick={handleEmptySlotClick}
    >
      {hasOverflow && (
        <div
          className="absolute left-0 right-0 bottom-0 bg-gray-50/60 dark:bg-gray-900/40 pointer-events-none"
          style={{ top: `${((nominalEnd - dayStart) / totalHours) * 100}%` }}
        >
          <div className="border-t border-dashed border-gray-300 dark:border-gray-600" />
        </div>
      )}

      {hourLabels.map(({ hour, pct }) => (
        <div
          key={hour}
          className="absolute left-0 right-0 pointer-events-none"
          style={{ top: `${pct}%` }}
        >
          <div className="border-t border-gray-100 dark:border-gray-800" />
        </div>
      ))}

      {today && <NowLine dayStart={dayStart} dayEnd={dayEnd} />}

      <div className="absolute inset-0 px-0.5">
        {col.blocks.map((block) => {
          const isBackdrop = block.isDayOffBackdrop === true;
          const leftPct = isBackdrop ? 0 : block.laneLeftPct;
          const widthPct = isBackdrop ? 100 : block.laneWidthPct;
          const zIndex = isBackdrop ? 1 : 10 + block.column;
          return (
            <div
              key={block.appointment._id}
              className="absolute"
              style={{
                top: `${block.top}%`,
                height: `${block.height}%`,
                left: `${leftPct}%`,
                width: `${widthPct}%`,
                padding: "0 1px",
                zIndex,
              }}
            >
              <TimelineBlock
                appointment={block.appointment}
                techs={techs}
                heightPct={block.height}
                isPinned={pinnedAppt?.appointment._id === block.appointment._id}
                dayOffBackdrop={isBackdrop}
                appointmentDragEnabled={appointmentDragEnabled}
                onHover={onHover}
                onHoverEnd={onHoverEnd}
                onClick={onClick}
                onDoubleClick={onDoubleClick}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function NowLine({ dayStart, dayEnd }: { dayStart: number; dayEnd: number }) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(interval);
  }, []);

  const totalMinutes = (dayEnd - dayStart) * 60;
  const currentMinutes = (now.getHours() - dayStart) * 60 + now.getMinutes();
  const pct = (currentMinutes / totalMinutes) * 100;

  if (currentMinutes < 0 || currentMinutes > totalMinutes) return null;

  return (
    <div className="absolute left-0 right-0 z-30 pointer-events-none" style={{ top: `${pct}%` }}>
      <div className="relative flex items-center">
        <div className="w-2 h-2 rounded-full bg-red-500 dark:bg-red-400 -ml-0.5 shrink-0" />
        <div className="flex-1 h-[1.5px] bg-red-500/80 dark:bg-red-400/80" />
      </div>
    </div>
  );
}
