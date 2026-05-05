"use client";

/**
 * Large component: week timeline + headers + scroll sync are one layout unit (documented exception
 * to the ~200-line guideline in frontend rules).
 */

import { useMemo, useRef, useEffect, useCallback, useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import { format, parseISO, isToday, differenceInMinutes } from "date-fns";
import { useTranslations } from "next-intl";
import type { Appointment, Tech, CalendarSettings } from "@/features/calendar/types";
import {
  CALENDAR_DND_WEEK_DAY_TYPE,
  type CalendarWeekDayDropData,
} from "@/features/calendar/lib/calendar-dnd-data";
import {
  groupAppointmentsByDay,
  layoutAppointmentsWeek,
  normalizeStatus,
  STATUS_CONFIG,
  type WeekPositionedBlock,
  type AppointmentStatus,
} from "@/features/calendar/lib/timeline-utils";
import {
  getWorkingHoursForDay,
  getCenteredThreeWeekDays,
  CALENDAR_APPOINTMENT_POPOVER_HOVER_DELAY_MS,
  WEEK_VIEW_DAY_COLUMN_MIN_PX,
  WEEK_VIEW_OVERLAP_LANE_MIN_PX,
} from "@/features/calendar/lib/calendar-utils";
import { TimelineBlock } from "./timeline-block";
import { AppointmentPopover } from "./appointment-popover";

/** Timeline: whole-week horizontal track — large thumb so scrolling is obvious. */
const WEEK_TIMELINE_H_SCROLL_CLASSES =
  "min-w-0 flex-1 overflow-x-scroll overflow-y-hidden h-full min-h-0 [scrollbar-gutter:stable_both-edges] [scrollbar-width:auto] " +
  "[&::-webkit-scrollbar]:h-4 [&::-webkit-scrollbar-track]:rounded-md [&::-webkit-scrollbar-track]:bg-slate-200 " +
  "dark:[&::-webkit-scrollbar-track]:bg-gray-800 [&::-webkit-scrollbar-thumb]:rounded-md " +
  "[&::-webkit-scrollbar-thumb]:min-h-[14px] [&::-webkit-scrollbar-thumb]:bg-slate-600 " +
  "dark:[&::-webkit-scrollbar-thumb]:bg-gray-400 [&::-webkit-scrollbar-thumb]:border-2 " +
  "[&::-webkit-scrollbar-thumb]:border-slate-200 dark:[&::-webkit-scrollbar-thumb]:border-gray-800";

/** Day headers: sync scroll with timeline but hide scrollbar (one primary bar under the grid). */
const WEEK_HEADER_H_SCROLL_CLASSES =
  "min-w-0 flex-1 overflow-x-scroll overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:h-0 [&::-webkit-scrollbar]:w-0";

function WeekTimelineDayColumn({
  dayKey,
  day,
  today,
  dndEnabled,
  onEmptySlotClick,
  children,
}: {
  dayKey: string;
  day: Date;
  today: boolean;
  dndEnabled: boolean;
  onEmptySlotClick: (e: React.MouseEvent<HTMLDivElement>, day: Date) => void;
  children: React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `week-day-${dayKey}`,
    data: {
      type: CALENDAR_DND_WEEK_DAY_TYPE,
      dateMs: day.getTime(),
    } satisfies CalendarWeekDayDropData,
    disabled: !dndEnabled,
  });

  return (
    <div
      ref={setNodeRef}
      className={`border-r border-gray-100 dark:border-gray-800 last:border-r-0 relative min-h-full h-full ${
        today ? "bg-teal-50/30 dark:bg-teal-950/10" : ""
      } ${isOver ? "ring-2 ring-inset ring-teal-600/35 dark:ring-teal-500/45 z-[5]" : ""}`}
      onClick={(e) => onEmptySlotClick(e, day)}
    >
      {children}
    </div>
  );
}

interface WeekViewRedesignProps {
  currentDate: Date;
  appointments: Appointment[];
  techs: Tech[];
  calendarSettings: CalendarSettings[];
  loading: boolean;
  onDayClick?: (day: Date) => void;
  onEmptySlotClick?: (date: Date, startTime: string, endTime: string) => void;
  onAppointmentDoubleClick?: (appointment: Appointment) => void;
  companyId?: string | null;
  shopId?: string | null;
  dismissPreviewSignal?: number;
  /** Enables drag-and-drop move between days (requires parent DndContext). */
  appointmentDragEnabled?: boolean;
}

export function WeekViewRedesign({
  currentDate,
  appointments,
  techs,
  calendarSettings,
  loading,
  onDayClick,
  onEmptySlotClick,
  onAppointmentDoubleClick,
  companyId,
  shopId,
  dismissPreviewSignal,
  appointmentDragEnabled = false,
}: WeekViewRedesignProps) {
  const t = useTranslations("calendar");
  const scrollRef = useRef<HTMLDivElement>(null);
  const weekHeaderHScrollRef = useRef<HTMLDivElement>(null);
  const weekTimelineHScrollRef = useRef<HTMLDivElement>(null);
  const weekHScrollLockRef = useRef(false);
  const hasCenteredWeekRef = useRef(false);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [hasCompletedInitialLoad, setHasCompletedInitialLoad] = useState(false);

  const [hoveredAppt, setHoveredAppt] = useState<{
    appointment: Appointment;
    rect: DOMRect;
  } | null>(null);
  const [pinnedAppt, setPinnedAppt] = useState<{
    appointment: Appointment;
    rect: DOMRect;
  } | null>(null);

  const days = useMemo(() => getCenteredThreeWeekDays(currentDate), [currentDate]);

  const dayWorkingHours = useMemo(
    () => days.map((day) => getWorkingHoursForDay(day.getDay(), calendarSettings)),
    [days, calendarSettings]
  );

  const appointmentsByDay = useMemo(
    () => groupAppointmentsByDay(appointments, days),
    [appointments, days]
  );

  const { globalStart, globalEnd } = useMemo(() => {
    let min = 8;
    let max = 18;
    for (const wh of dayWorkingHours) {
      if (wh.isOpen) {
        min = Math.min(min, wh.startHour);
        max = Math.max(max, wh.endHour);
      }
    }
    return { globalStart: min, globalEnd: max };
  }, [dayWorkingHours]);

  const totalHours = globalEnd - globalStart;

  const hourLabels = useMemo(() => {
    const labels: { hour: number; pct: number }[] = [];
    for (let h = globalStart; h <= globalEnd; h++) {
      labels.push({ hour: h, pct: ((h - globalStart) / totalHours) * 100 });
    }
    return labels;
  }, [globalStart, globalEnd, totalHours]);

  const dayLayouts = useMemo(() => {
    const map = new Map<string, {
      blocks: WeekPositionedBlock[];
      dayMaxLanes: number;
      capacity: number;
      count: number;
      statusCounts: Map<AppointmentStatus, number>;
    }>();

    for (let i = 0; i < days.length; i++) {
      const day = days[i];
      const wh = dayWorkingHours[i];
      if (day === undefined || wh === undefined) continue;
      const key = format(day, "yyyy-MM-dd");
      const dayAppts = appointmentsByDay.get(key) || [];
      const blocks = wh.isOpen ? layoutAppointmentsWeek(dayAppts, wh.startHour, wh.endHour) : [];
      const dayMaxLanes = blocks.reduce((m, b) => Math.max(m, b.localColumns), 0) || 1;

      const totalAvail = (wh.endHour - wh.startHour) * 60 * Math.max(techs.length, 1);
      let scheduled = 0;
      for (const a of dayAppts) {
        scheduled += Math.max(differenceInMinutes(parseISO(a.endDateTime), parseISO(a.startDateTime)), 0);
      }
      const pct = totalAvail > 0 ? Math.min(Math.round((scheduled / totalAvail) * 100), 100) : 0;

      const statusCounts = new Map<AppointmentStatus, number>();
      for (const a of dayAppts) {
        const s = normalizeStatus(a.status);
        statusCounts.set(s, (statusCounts.get(s) || 0) + 1);
      }

      map.set(key, { blocks, dayMaxLanes, capacity: pct, count: dayAppts.length, statusCounts });
    }
    return map;
  }, [days, dayWorkingHours, appointmentsByDay, techs.length]);

  const weekColumnWidths = useMemo(() => {
    return days.map((day, i) => {
      const wh = dayWorkingHours[i];
      if (wh === undefined || !wh.isOpen) return 32;
      const key = format(day, "yyyy-MM-dd");
      const dayMaxLanes = dayLayouts.get(key)?.dayMaxLanes ?? 1;
      return Math.max(WEEK_VIEW_DAY_COLUMN_MIN_PX, dayMaxLanes * WEEK_VIEW_OVERLAP_LANE_MIN_PX);
    });
  }, [days, dayWorkingHours, dayLayouts]);

  const weekGridTemplateColumns = useMemo(
    () => weekColumnWidths.map((width) => `${width}px`).join(" "),
    [weekColumnWidths]
  );

  const syncWeekHorizontalScroll = useCallback((source: "header" | "timeline") => {
    const headerEl = weekHeaderHScrollRef.current;
    const timelineEl = weekTimelineHScrollRef.current;
    if (!headerEl || !timelineEl || weekHScrollLockRef.current) return;
    weekHScrollLockRef.current = true;
    const left = source === "header" ? headerEl.scrollLeft : timelineEl.scrollLeft;
    headerEl.scrollLeft = left;
    timelineEl.scrollLeft = left;
    requestAnimationFrame(() => {
      weekHScrollLockRef.current = false;
    });
  }, []);

  useEffect(() => {
    const headerEl = weekHeaderHScrollRef.current;
    const timelineEl = weekTimelineHScrollRef.current;
    if (!headerEl || !timelineEl) return;

    const centerWeekOffset = weekColumnWidths.slice(0, 7).reduce((sum, width) => sum + width, 0);
    const behavior: ScrollBehavior = hasCenteredWeekRef.current ? "smooth" : "auto";
    headerEl.scrollTo({ left: centerWeekOffset, behavior });
    timelineEl.scrollTo({ left: centerWeekOffset, behavior });
    hasCenteredWeekRef.current = true;
  }, [currentDate, weekColumnWidths]);

  const weekTotals = useMemo(() => {
    let totalAppts = 0;
    let totalScheduledMin = 0;
    let totalAvailMin = 0;
    const statusCounts = new Map<AppointmentStatus, number>();

    for (let i = 0; i < days.length; i++) {
      const wh = dayWorkingHours[i];
      const day = days[i];
      if (wh === undefined || day === undefined) continue;
      const key = format(day, "yyyy-MM-dd");
      const dayAppts = appointmentsByDay.get(key) || [];
      totalAppts += dayAppts.length;

      if (wh.isOpen) {
        totalAvailMin += (wh.endHour - wh.startHour) * 60 * Math.max(techs.length, 1);
      }
      for (const a of dayAppts) {
        totalScheduledMin += Math.max(differenceInMinutes(parseISO(a.endDateTime), parseISO(a.startDateTime)), 0);
        const s = normalizeStatus(a.status);
        statusCounts.set(s, (statusCounts.get(s) || 0) + 1);
      }
    }

    const capacityPct = totalAvailMin > 0
      ? Math.min(Math.round((totalScheduledMin / totalAvailMin) * 100), 100)
      : 0;

    return { totalAppts, capacityPct, statusCounts };
  }, [days, dayWorkingHours, appointmentsByDay, techs.length]);

  useEffect(() => {
    if (!scrollRef.current) return;
    const now = new Date();
    const currentMinutes = (now.getHours() - globalStart) * 60 + now.getMinutes();
    const totalMinutes = (globalEnd - globalStart) * 60;
    const pct = currentMinutes / totalMinutes;
    if (pct >= 0 && pct <= 1) {
      const containerHeight = scrollRef.current.scrollHeight;
      const scrollTarget = pct * containerHeight - scrollRef.current.clientHeight / 3;
      scrollRef.current.scrollTop = Math.max(0, scrollTarget);
    }
  }, [globalStart, globalEnd]);

  useEffect(() => {
    if (!loading) {
      queueMicrotask(() => setHasCompletedInitialLoad(true));
    }
  }, [loading]);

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

  const toTimeString = useCallback((totalMinutes: number) => {
    const bounded = Math.max(0, Math.min(23 * 60 + 59, totalMinutes));
    const hours = Math.floor(bounded / 60);
    const minutes = bounded % 60;
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
  }, []);

  const handleEmptySlotClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>, day: Date) => {
      if (!onEmptySlotClick) return;
      const rect = e.currentTarget.getBoundingClientRect();
      if (rect.height <= 0) return;

      const clickRatio = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      const clickedMinutes = globalStart * 60 + clickRatio * totalHours * 60;
      const snappedStartMinutes = Math.round(clickedMinutes / 30) * 30;
      const startTime = toTimeString(snappedStartMinutes);
      const endTime = toTimeString(snappedStartMinutes + 60);

      onEmptySlotClick(day, startTime, endTime);
    },
    [globalStart, onEmptySlotClick, toTimeString, totalHours]
  );

  const isInitialLoad = loading && !hasCompletedInitialLoad;

  if (isInitialLoad) {
    return (
      <div className="flex h-full">
        <div className="w-12 shrink-0 border-r border-gray-200 dark:border-gray-700 pt-[76px]">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="h-14 pr-2 flex items-start justify-end">
              <div className="h-2 w-6 rounded bg-gray-200 dark:bg-gray-800 animate-pulse" />
            </div>
          ))}
        </div>
        <div className="flex-1 grid" style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}>
          {days.map((day) => (
            <div
              key={format(day, "yyyy-MM-dd")}
              className="border-r border-gray-100 dark:border-gray-800 last:border-r-0"
            >
              <div className="p-3 border-b border-gray-200 dark:border-gray-700 space-y-2">
                <div className="h-2 w-8 rounded bg-gray-200 dark:bg-gray-800 animate-pulse mx-auto" />
                <div className="h-6 w-6 rounded-full bg-gray-200 dark:bg-gray-800 animate-pulse mx-auto" />
                <div className="h-1.5 w-full rounded bg-gray-100 dark:bg-gray-800 animate-pulse" />
              </div>
              <div className="p-2 space-y-2">
                {Array.from({ length: 3 }).map((_, j) => (
                  <div key={j} className="h-16 rounded-md bg-gray-100 dark:bg-gray-800/50 animate-pulse" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-full relative transition-opacity duration-200 ${loading ? "opacity-60" : ""}`}>
      {loading && (
        <div className="absolute inset-0 z-20 pointer-events-none">
          <div className="h-0.5 w-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
            <div className="h-full w-1/3 bg-teal-500 dark:bg-teal-400 animate-[shimmer_1.2s_ease-in-out_infinite]" />
          </div>
        </div>
      )}

      {/* Weekly summary bar */}
      <div className="flex items-center gap-4 px-4 py-1.5 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shrink-0">
        <span className="text-[11px] text-gray-500 dark:text-gray-400">
          {t("totalThisWeek", { count: weekTotals.totalAppts })}
        </span>
        <div className="flex items-center gap-1.5">
          <div className="w-16 h-1.5 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                weekTotals.capacityPct >= 90
                  ? "bg-red-500 dark:bg-red-400"
                  : weekTotals.capacityPct >= 70
                    ? "bg-amber-500 dark:bg-amber-400"
                    : "bg-emerald-500 dark:bg-emerald-400"
              }`}
              style={{ width: `${weekTotals.capacityPct}%` }}
            />
          </div>
          <span
            className={`text-[10px] font-semibold tabular-nums ${
              weekTotals.capacityPct >= 90
                ? "text-red-600 dark:text-red-400"
                : weekTotals.capacityPct >= 70
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-emerald-600 dark:text-emerald-400"
            }`}
          >
            {weekTotals.capacityPct}%
          </span>
        </div>

        <div className="h-4 w-px bg-gray-200 dark:bg-gray-700" />

        <div className="flex items-center gap-1.5 flex-wrap">
          {(
            ["scheduled", "checked-in", "in-progress", "complete", "no-show", "cancelled"] as AppointmentStatus[]
          ).map((s) => {
            const count = weekTotals.statusCounts.get(s);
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
      </div>

      {/* Sticky day headers — horizontal scroll synced with timeline */}
      <div className="flex shrink-0 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 z-10 min-w-0">
        <div className="w-12 shrink-0 border-r border-gray-200 dark:border-gray-700" />
        <div
          ref={weekHeaderHScrollRef}
          className={WEEK_HEADER_H_SCROLL_CLASSES}
          onScroll={() => syncWeekHorizontalScroll("header")}
        >
          <div className="grid w-max min-w-full" style={{ gridTemplateColumns: weekGridTemplateColumns }}>
          {days.map((day, i) => {
            const key = format(day, "yyyy-MM-dd");
            const today = isToday(day);
            const wh = dayWorkingHours[i];
            const layout = dayLayouts.get(key);
            const pct = layout?.capacity ?? 0;
            const count = layout?.count ?? 0;
            if (wh === undefined || !wh.isOpen) {
              return (
                <div
                  key={key}
                  className="py-2 text-center border-r border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/50"
                >
                  <div className="text-[8px] font-medium text-gray-400 dark:text-gray-600 uppercase tracking-wide">
                    {format(day, "EEE")}
                  </div>
                  <div className="text-[10px] text-gray-400 dark:text-gray-600 mt-0.5">
                    {format(day, "d")}
                  </div>
                </div>
              );
            }

            return (
              <div
                key={key}
                className={`px-2 py-2 text-center border-r border-gray-100 dark:border-gray-800 last:border-r-0 cursor-pointer hover:bg-slate-50 dark:hover:bg-gray-800/50 transition-colors ${
                  today ? "bg-teal-50/40 dark:bg-teal-950/20" : ""
                }`}
                onClick={() => onDayClick?.(day)}
              >
                <div className="text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  {format(day, "EEE")}
                </div>
                <div
                  className={`text-lg font-bold mt-0.5 leading-none ${
                    today
                      ? "w-8 h-8 rounded-full bg-teal-700 dark:bg-teal-500 text-white inline-flex items-center justify-center mx-auto"
                      : "text-gray-900 dark:text-gray-100"
                  }`}
                >
                  {format(day, "d")}
                </div>
                <div className="mt-1.5 flex items-center gap-1.5 px-1">
                  <div className="flex-1 h-1.5 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        pct >= 90
                          ? "bg-red-500 dark:bg-red-400"
                          : pct >= 70
                            ? "bg-amber-500 dark:bg-amber-400"
                            : "bg-emerald-500 dark:bg-emerald-400"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span
                    className={`text-[10px] font-semibold tabular-nums ${
                      pct >= 90
                        ? "text-red-600 dark:text-red-400"
                        : pct >= 70
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-emerald-600 dark:text-emerald-400"
                    }`}
                  >
                    {count}
                  </span>
                </div>
              </div>
            );
          })}
          </div>
        </div>
      </div>

      {/* Timeline: vertical scroll for time; horizontal scroll for whole week (synced with headers) */}
      <div ref={scrollRef} className="flex-1 flex min-h-0 min-w-0 overflow-y-auto overflow-x-hidden">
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

        <div
          ref={weekTimelineHScrollRef}
          className={WEEK_TIMELINE_H_SCROLL_CLASSES}
          onScroll={() => syncWeekHorizontalScroll("timeline")}
        >
          <div
            className="grid min-h-full w-max min-w-full"
            style={{ gridTemplateColumns: weekGridTemplateColumns }}
          >
            {days.map((day, i) => {
              const key = format(day, "yyyy-MM-dd");
              const wh = dayWorkingHours[i];
              const today = isToday(day);
              const layout = dayLayouts.get(key);
              const blocks = layout?.blocks ?? [];

              if (wh === undefined || !wh.isOpen) {
                return (
                  <div
                    key={key}
                    className="border-r border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/30 relative min-h-full"
                  />
                );
              }

              return (
                <WeekTimelineDayColumn
                  key={key}
                  dayKey={key}
                  day={day}
                  today={today}
                  dndEnabled={appointmentDragEnabled}
                  onEmptySlotClick={handleEmptySlotClick}
                >
                  <div
                    className="relative h-full box-border"
                    style={{ minHeight: totalHours * 56 }}
                  >
                    {hourLabels.map(({ hour, pct }) => (
                      <div
                        key={hour}
                        className="absolute left-0 right-0 pointer-events-none"
                        style={{ top: `${pct}%` }}
                      >
                        <div className="border-t border-gray-100/50 dark:border-gray-800/40" />
                      </div>
                    ))}

                    {today && <NowLine dayStart={globalStart} dayEnd={globalEnd} />}

                    <div className="absolute inset-0 px-0.5">
                      {blocks.map((block) => {
                        const isBackdrop = block.isDayOffBackdrop === true;
                        const leftPct = isBackdrop ? 0 : block.laneLeftPct;
                        const widthPct = isBackdrop ? 100 : block.laneWidthPct;
                        const isPinned = pinnedAppt?.appointment._id === block.appointment._id;
                        const zIndex = isBackdrop
                          ? isPinned
                            ? 4
                            : 1
                          : isPinned
                            ? 50
                            : 12 + block.column;

                        return (
                          <div
                            key={block.appointment._id}
                            className="absolute"
                            style={{
                              top: `${block.top}%`,
                              height: `${block.height}%`,
                              left: `${leftPct}%`,
                              width: `${widthPct}%`,
                              zIndex,
                              padding: "1.5px 1.5px",
                            }}
                          >
                            <TimelineBlock
                              appointment={block.appointment}
                              techs={techs}
                              heightPct={block.height}
                              variant="week"
                              isPinned={isPinned}
                              dayOffBackdrop={isBackdrop}
                              appointmentDragEnabled={appointmentDragEnabled}
                              onHover={handleAppointmentHover}
                              onHoverEnd={handleAppointmentHoverEnd}
                              onClick={handleAppointmentClick}
                              onDoubleClick={(appt) => onAppointmentDoubleClick?.(appt)}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </WeekTimelineDayColumn>
              );
            })}
          </div>
        </div>
      </div>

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
