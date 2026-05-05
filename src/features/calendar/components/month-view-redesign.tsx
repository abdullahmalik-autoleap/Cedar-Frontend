"use client";

/**
 * Large component: month grid + popovers + layout share tightly coupled geometry; splitting would
 * obscure the calendar model (documented exception to the ~200-line guideline in frontend rules).
 */

import {
  useMemo,
  useState,
  useEffect,
  useCallback,
  useRef,
  useLayoutEffect,
} from "react";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isToday,
  parseISO,
  differenceInMinutes,
} from "date-fns";
import { useTranslations } from "next-intl";
import { Settings2, Car, TrendingUp, CalendarDays, Users } from "lucide-react";
import type { Appointment, Tech, CalendarSettings } from "@/features/calendar/types";
import {
  calculateRevenueProjection,
  formatCurrency,
  formatCurrencyFull,
  capacityColor,
  normalizeStatus,
  STATUS_CONFIG,
  getCustomerName,
  type AppointmentStatus,
} from "@/features/calendar/lib/timeline-utils";
import { getWorkingHoursForDay } from "@/features/calendar/lib/calendar-utils";
import { calendarAppointmentCustomerNameClass } from "@/features/calendar/lib/calendar-appointment-card-classes";
import { MonthDayPopover } from "./month-day-popover";
import { AppointmentPopover } from "./appointment-popover";

function getScrollViewportElement(start: HTMLElement | null): Element {
  if (typeof window === "undefined") return document.documentElement;
  let node: HTMLElement | null = start;
  while (node) {
    const { overflowY } = getComputedStyle(node);
    if (overflowY === "auto" || overflowY === "scroll") return node;
    node = node.parentElement;
  }
  return document.documentElement;
}

interface MonthViewRedesignProps {
  currentDate: Date;
  appointments: Appointment[];
  techs: Tech[];
  calendarSettings: CalendarSettings[];
  loading: boolean;
  onDateClick: (date: Date) => void;
  onAppointmentDoubleClick?: (appointment: Appointment) => void;
  companyId?: string | null;
  shopId?: string | null;
  dismissPreviewSignal?: number;
}

const STORAGE_KEY = "autoleap-revenue-config";
const DEFAULT_SHOW_RATE = 80;
const DEFAULT_AVG_RO = 450;
const PREVIEW_APPOINTMENTS = 3;
const HOVER_SHOW_MS = 150;
const HOVER_HIDE_MS = 120;

const WEEKDAY_KEYS = ["dayMon", "dayTue", "dayWed", "dayThu", "dayFri", "daySat", "daySun"] as const;

const CAPACITY_BG: Record<"green" | "amber" | "red", string> = {
  green: "bg-emerald-50/60 dark:bg-emerald-950/15",
  amber: "bg-amber-50/60 dark:bg-amber-950/15",
  red: "bg-red-50/60 dark:bg-red-950/15",
};

const CAPACITY_BAR: Record<"green" | "amber" | "red", string> = {
  green: "bg-emerald-500 dark:bg-emerald-400",
  amber: "bg-amber-500 dark:bg-amber-400",
  red: "bg-red-500 dark:bg-red-400",
};

const CAPACITY_TEXT: Record<"green" | "amber" | "red", string> = {
  green: "text-emerald-600 dark:text-emerald-400",
  amber: "text-amber-600 dark:text-amber-400",
  red: "text-red-600 dark:text-red-400",
};

interface DayData {
  date: Date;
  key: string;
  inMonth: boolean;
  isOpen: boolean;
  appointments: Appointment[];
  carCount: number;
  capacityPct: number;
  scheduledMin: number;
  availableMin: number;
}

interface WeekData {
  days: DayData[];
  totalCars: number;
  avgCapacity: number;
}

type DayPopoverState = {
  anchorRect: DOMRect;
  date: Date;
  appointments: Appointment[];
  dayKey: string;
};

function loadConfig(): { showRate: number; avgRO: number } {
  if (typeof window === "undefined") return { showRate: DEFAULT_SHOW_RATE, avgRO: DEFAULT_AVG_RO };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        showRate: typeof parsed.showRate === "number" ? parsed.showRate : DEFAULT_SHOW_RATE,
        avgRO: typeof parsed.avgRO === "number" ? parsed.avgRO : DEFAULT_AVG_RO,
      };
    }
  } catch { /* fallback */ }
  return { showRate: DEFAULT_SHOW_RATE, avgRO: DEFAULT_AVG_RO };
}

function sortApptsByStart(a: Appointment, b: Appointment): number {
  return parseISO(a.startDateTime).getTime() - parseISO(b.startDateTime).getTime();
}

export function MonthViewRedesign({
  currentDate,
  appointments,
  techs,
  calendarSettings,
  loading,
  onDateClick,
  onAppointmentDoubleClick,
  companyId,
  shopId,
  dismissPreviewSignal,
}: MonthViewRedesignProps) {
  const t = useTranslations("calendar");

  const [showRate, setShowRate] = useState(() => loadConfig().showRate);
  const [avgRO, setAvgRO] = useState(() => loadConfig().avgRO);
  const [configOpen, setConfigOpen] = useState(false);
  const [dayPopover, setDayPopover] = useState<DayPopoverState | null>(null);
  const [pinnedAppt, setPinnedAppt] = useState<{ appointment: Appointment; rect: DOMRect } | null>(null);
  const [viewportRect, setViewportRect] = useState<DOMRect | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const hoverShowTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverHideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pinnedApptRef = useRef<typeof pinnedAppt>(null);

  useLayoutEffect(() => {
    pinnedApptRef.current = pinnedAppt;
  }, [pinnedAppt]);

  const clearHoverTimers = useCallback(() => {
    if (hoverShowTimerRef.current) {
      clearTimeout(hoverShowTimerRef.current);
      hoverShowTimerRef.current = null;
    }
    if (hoverHideTimerRef.current) {
      clearTimeout(hoverHideTimerRef.current);
      hoverHideTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearHoverTimers(), [clearHoverTimers]);

  const updateViewportRect = useCallback(() => {
    const el = getScrollViewportElement(rootRef.current);
    setViewportRect(el.getBoundingClientRect());
  }, []);

  useEffect(() => {
    updateViewportRect();
    const scrollEl = getScrollViewportElement(rootRef.current);
    scrollEl.addEventListener("scroll", updateViewportRect, { passive: true });
    window.addEventListener("resize", updateViewportRect);
    return () => {
      scrollEl.removeEventListener("scroll", updateViewportRect);
      window.removeEventListener("resize", updateViewportRect);
    };
  }, [updateViewportRect]);

  useLayoutEffect(() => {
    if (dayPopover) updateViewportRect();
  }, [dayPopover, updateViewportRect]);

  const persistConfig = useCallback((rate: number, ro: number) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ showRate: rate, avgRO: ro }));
    } catch { /* ignore */ }
  }, []);

  const handleShowRateChange = useCallback((val: number) => {
    const clamped = Math.max(0, Math.min(100, val));
    setShowRate(clamped);
    persistConfig(clamped, avgRO);
  }, [avgRO, persistConfig]);

  const handleAvgROChange = useCallback((val: number) => {
    const clamped = Math.max(0, val);
    setAvgRO(clamped);
    persistConfig(showRate, clamped);
  }, [showRate, persistConfig]);

  const scheduleDayPopover = useCallback(
    (el: HTMLElement | null, day: DayData) => {
      if (!el || !day.inMonth || day.carCount === 0) return;
      clearHoverTimers();
      hoverShowTimerRef.current = setTimeout(() => {
        const rect = el.getBoundingClientRect();
        setDayPopover({
          anchorRect: rect,
          date: day.date,
          appointments: [...day.appointments].sort(sortApptsByStart),
          dayKey: day.key,
        });
      }, HOVER_SHOW_MS);
    },
    [clearHoverTimers]
  );

  const cancelDayPopoverShow = useCallback(() => {
    if (hoverShowTimerRef.current) {
      clearTimeout(hoverShowTimerRef.current);
      hoverShowTimerRef.current = null;
    }
  }, []);

  const scheduleDayPopoverHide = useCallback(() => {
    cancelDayPopoverShow();
    hoverHideTimerRef.current = setTimeout(() => {
      if (pinnedApptRef.current) return;
      setDayPopover(null);
    }, HOVER_HIDE_MS);
  }, [cancelDayPopoverShow]);

  const keepDayPopoverOpen = useCallback(() => {
    if (hoverHideTimerRef.current) {
      clearTimeout(hoverHideTimerRef.current);
      hoverHideTimerRef.current = null;
    }
  }, []);

  const handleMonthDayAppointmentClick = useCallback(
    (appt: Appointment, rect: DOMRect) => {
      clearHoverTimers();
      setPinnedAppt((prev) =>
        prev?.appointment._id === appt._id ? null : { appointment: appt, rect }
      );
    },
    [clearHoverTimers]
  );

  const handlePinnedPopoverClose = useCallback(() => {
    setPinnedAppt(null);
  }, []);

  const handlePinnedPopoverOpenDay = useCallback(() => {
    const appt = pinnedApptRef.current?.appointment;
    if (!appt) return;
    const d = parseISO(appt.startDateTime);
    clearHoverTimers();
    setPinnedAppt(null);
    setDayPopover(null);
    onDateClick(d);
  }, [clearHoverTimers, onDateClick]);

  useEffect(() => {
    clearHoverTimers();
    setPinnedAppt(null);
    setDayPopover(null);
  }, [dismissPreviewSignal, clearHoverTimers]);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const allDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const appointmentsByDay = useMemo(() => {
    const map = new Map<string, Appointment[]>();
    for (const appt of appointments) {
      const key = format(parseISO(appt.startDateTime), "yyyy-MM-dd");
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(appt);
    }
    return map;
  }, [appointments]);

  const weeks = useMemo<WeekData[]>(() => {
    const result: WeekData[] = [];
    for (let i = 0; i < allDays.length; i += 7) {
      const weekDays = allDays.slice(i, i + 7);
      const days: DayData[] = weekDays.map((day) => {
        const key = format(day, "yyyy-MM-dd");
        const dayAppts = appointmentsByDay.get(key) || [];
        const inMonth = isSameMonth(day, currentDate);
        const wh = getWorkingHoursForDay(day.getDay(), calendarSettings);
        const isOpen = wh.isOpen;
        const dayStart = isOpen ? wh.startHour : 8;
        const dayEnd = isOpen ? wh.endHour : 18;
        const availableMin = (dayEnd - dayStart) * 60 * Math.max(techs.length, 1);

        let scheduledMin = 0;
        for (const a of dayAppts) {
          scheduledMin += Math.max(
            differenceInMinutes(parseISO(a.endDateTime), parseISO(a.startDateTime)),
            0
          );
        }

        const capacityPct = availableMin > 0
          ? Math.min(Math.round((scheduledMin / availableMin) * 100), 100)
          : 0;

        return {
          date: day,
          key,
          inMonth,
          isOpen,
          appointments: dayAppts,
          carCount: dayAppts.length,
          capacityPct,
          scheduledMin,
          availableMin,
        };
      });

      const inMonthDays = days.filter((d) => d.inMonth && d.isOpen);
      const totalCars = inMonthDays.reduce((s, d) => s + d.carCount, 0);
      const avgCapacity = inMonthDays.length > 0
        ? Math.round(inMonthDays.reduce((s, d) => s + d.capacityPct, 0) / inMonthDays.length)
        : 0;

      result.push({ days, totalCars, avgCapacity });
    }
    return result;
  }, [allDays, appointmentsByDay, currentDate, calendarSettings, techs.length]);

  const monthTotals = useMemo(() => {
    let totalCars = 0;
    let totalScheduledMin = 0;
    let totalAvailableMin = 0;

    for (const week of weeks) {
      for (const day of week.days) {
        if (!day.inMonth) continue;
        totalCars += day.carCount;
        totalScheduledMin += day.scheduledMin;
        totalAvailableMin += day.availableMin;
      }
    }

    const capacityPct = totalAvailableMin > 0
      ? Math.min(Math.round((totalScheduledMin / totalAvailableMin) * 100), 100)
      : 0;

    return { totalCars, capacityPct };
  }, [weeks]);

  const monthProjection = useMemo(
    () => calculateRevenueProjection(monthTotals.totalCars, showRate / 100, avgRO),
    [monthTotals.totalCars, showRate, avgRO]
  );

  const statusSummary = useMemo(() => {
    const counts = new Map<AppointmentStatus, number>();
    for (const appt of appointments) {
      const d = parseISO(appt.startDateTime);
      if (!isSameMonth(d, currentDate)) continue;
      const s = normalizeStatus(appt.status);
      counts.set(s, (counts.get(s) || 0) + 1);
    }
    return counts;
  }, [appointments, currentDate]);

  if (loading) {
    return (
      <div className="flex flex-col h-full">
        <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
          <div className="h-5 w-64 rounded bg-gray-200 dark:bg-gray-800 animate-pulse" />
        </div>
        <div className="grid grid-cols-8 border-b border-gray-200 dark:border-gray-700">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="text-center py-2">
              <div className="h-2 w-8 rounded bg-gray-200 dark:bg-gray-800 animate-pulse mx-auto" />
            </div>
          ))}
        </div>
        <div className="flex-1 grid grid-cols-8 auto-rows-fr">
          {Array.from({ length: 40 }).map((_, i) => (
            <div key={i} className="border-b border-r border-gray-100 dark:border-gray-800 p-2">
              <div className="h-3 w-4 rounded bg-gray-200 dark:bg-gray-800 animate-pulse mb-2" />
              <div className="h-2 w-12 rounded bg-gray-100 dark:bg-gray-800/50 animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const flyOutViewport =
    viewportRect ??
    (typeof window !== "undefined"
      ? new DOMRect(0, 0, window.innerWidth, window.innerHeight)
      : new DOMRect(0, 0, 0, 0));

  return (
    <div ref={rootRef} className="flex flex-col h-full">
      {/* Monthly Summary / KPI Bar */}
      <div className="shrink-0 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
        <div className="flex items-center gap-3 px-4 py-2 flex-wrap">
          {/* Month label */}
          <div className="text-sm font-bold text-gray-900 dark:text-gray-100">
            {format(currentDate, "MMMM yyyy")}
          </div>

          <div className="h-4 w-px bg-gray-200 dark:bg-gray-700" />

          {/* Scheduled cars */}
          <div className="flex items-center gap-1.5">
            <Car className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-[11px] text-gray-500 dark:text-gray-400">
              {t("scheduledCars")}
            </span>
            <span className="text-sm font-bold text-gray-900 dark:text-gray-100 tabular-nums">
              {monthTotals.totalCars}
            </span>
          </div>

          <div className="h-4 w-px bg-gray-200 dark:bg-gray-700" />

          {/* Expected shows */}
          <div className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-[11px] text-gray-500 dark:text-gray-400">
              {t("expectedShows")}
            </span>
            <span className="text-sm font-bold text-gray-900 dark:text-gray-100 tabular-nums">
              {monthProjection.expectedShows}
            </span>
          </div>

          <div className="h-4 w-px bg-gray-200 dark:bg-gray-700" />

          {/* Projected revenue */}
          <div className="flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
            <span className="text-[11px] text-gray-500 dark:text-gray-400">
              {t("projectedRevenue")}
            </span>
            <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
              {formatCurrencyFull(monthProjection.projectedRevenue)}
            </span>
          </div>

          <div className="h-4 w-px bg-gray-200 dark:bg-gray-700" />

          {/* Capacity */}
          <div className="flex items-center gap-1.5">
            <div className="w-16 h-1.5 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${CAPACITY_BAR[capacityColor(monthTotals.capacityPct)]}`}
                style={{ width: `${monthTotals.capacityPct}%` }}
              />
            </div>
            <span className={`text-[10px] font-semibold tabular-nums ${CAPACITY_TEXT[capacityColor(monthTotals.capacityPct)]}`}>
              {monthTotals.capacityPct}%
            </span>
          </div>

          <div className="h-4 w-px bg-gray-200 dark:bg-gray-700" />

          {/* Status chips */}
          <div className="flex items-center gap-1 flex-wrap">
            {(
              ["scheduled", "checked-in", "in-progress", "complete", "no-show", "cancelled"] as AppointmentStatus[]
            ).map((s) => {
              const count = statusSummary.get(s);
              if (!count) return null;
              const cfg = STATUS_CONFIG[s];
              return (
                <span
                  key={s}
                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-medium ${cfg.badge}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${cfg.stripe}`} />
                  <span className="truncate max-w-[7rem]">{t(cfg.labelKey)}</span>
                  <span className="tabular-nums font-semibold">{count}</span>
                </span>
              );
            })}
          </div>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Config toggle */}
          <button
            type="button"
            onClick={() => setConfigOpen(!configOpen)}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
              configOpen
                ? "border-teal-100 bg-teal-50 text-teal-700 dark:bg-teal-950/30 dark:text-teal-400"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-gray-800"
            }`}
          >
            <Settings2 className="w-3.5 h-3.5" />
            {t("configureProjection")}
          </button>
        </div>

        {/* Config controls (collapsible) */}
        {configOpen && (
          <div className="flex items-center gap-4 px-4 py-2 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50">
            <div className="flex items-center gap-2">
              <label className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                {t("showRate")}
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={showRate}
                  onChange={(e) => handleShowRateChange(parseInt(e.target.value))}
                  className="w-24 h-1.5 accent-teal-600 dark:accent-teal-500"
                />
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={showRate}
                  onChange={(e) => handleShowRateChange(parseInt(e.target.value) || 0)}
                  className="w-12 px-1.5 py-0.5 text-[11px] font-mono text-center border border-gray-200 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 tabular-nums"
                />
                <span className="text-[10px] text-gray-400">%</span>
              </div>
            </div>

            <div className="h-4 w-px bg-gray-200 dark:bg-gray-700" />

            <div className="flex items-center gap-2">
              <label className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                {t("avgRO")}
              </label>
              <div className="flex items-center gap-1">
                <span className="text-[11px] text-gray-400">$</span>
                <input
                  type="number"
                  min={0}
                  step={25}
                  value={avgRO}
                  onChange={(e) => handleAvgROChange(parseInt(e.target.value) || 0)}
                  className="w-16 px-1.5 py-0.5 text-[11px] font-mono text-center border border-gray-200 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 tabular-nums"
                />
              </div>
            </div>

            <div className="h-4 w-px bg-gray-200 dark:bg-gray-700" />

            <span className="text-[10px] text-gray-400 dark:text-gray-500">
              {t("noShowRate", { rate: 100 - showRate })}
            </span>
          </div>
        )}
      </div>

      {/* Day-of-week headers + Week summary header */}
      <div className="grid grid-cols-[repeat(7,1fr)_minmax(90px,auto)] border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shrink-0">
        {WEEKDAY_KEYS.map((key) => (
          <div
            key={key}
            className="text-center py-1.5 text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide"
          >
            {t(key)}
          </div>
        ))}
        <div className="text-center py-1.5 text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide border-l border-gray-200 dark:border-gray-700">
          {t("weekTotal")}
        </div>
      </div>

      {/* Calendar grid */}
      <div className="flex-1 flex flex-col min-h-0">
        {weeks.map((week, wi) => {
          const weekProjection = calculateRevenueProjection(week.totalCars, showRate / 100, avgRO);
          const weekCapColor = capacityColor(week.avgCapacity);

          return (
            <div
              key={wi}
              className="flex-1 grid grid-cols-[repeat(7,1fr)_minmax(90px,auto)] min-h-[92px]"
            >
              {/* Day cells */}
              {week.days.map((day) => {
                const today = isToday(day.date);
                const capColor = capacityColor(day.capacityPct);
                const dayProjection = calculateRevenueProjection(day.carCount, showRate / 100, avgRO);
                const showMetrics = day.inMonth && day.isOpen;
                const previewList = showMetrics && day.carCount > 0
                  ? [...day.appointments].sort(sortApptsByStart)
                  : [];
                const showPreviews = previewList.length > 0;
                const previewsToShow = previewList.slice(0, PREVIEW_APPOINTMENTS);
                const moreCount = previewList.length > PREVIEW_APPOINTMENTS
                  ? previewList.length - PREVIEW_APPOINTMENTS
                  : 0;

                const closedHatch = !day.isOpen && day.inMonth;

                return (
                  <div
                    key={day.key}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      clearHoverTimers();
                      setDayPopover(null);
                      setPinnedAppt(null);
                      onDateClick(day.date);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        clearHoverTimers();
                        setDayPopover(null);
                        setPinnedAppt(null);
                        onDateClick(day.date);
                      }
                    }}
                    onMouseEnter={(e) => scheduleDayPopover(e.currentTarget, day)}
                    onMouseLeave={scheduleDayPopoverHide}
                    className={`
                      relative overflow-hidden
                      border-b border-r border-gray-100 dark:border-gray-800
                      p-1.5 cursor-pointer transition-colors
                      hover:ring-1 hover:ring-inset hover:ring-teal-400/40
                      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-inset
                      ${!day.inMonth ? "opacity-45" : ""}
                      ${closedHatch ? "bg-slate-50/90 dark:bg-gray-900/50" : ""}
                      ${today && day.inMonth && (!showMetrics || day.carCount === 0)
                        ? "border-l-2 border-l-teal-600 dark:border-l-teal-400 bg-teal-50/45 dark:bg-teal-950/25 ring-1 ring-inset ring-teal-500/15 dark:ring-teal-400/20"
                        : ""}
                      ${showMetrics && day.carCount > 0
                        ? `${CAPACITY_BG[capColor]} ${today && day.inMonth ? "border-l-2 border-l-teal-600 dark:border-l-teal-400 ring-1 ring-inset ring-teal-500/25 dark:ring-teal-400/25" : ""}`
                        : ""}
                    `}
                  >
                    {closedHatch ? (
                      <div
                        aria-hidden
                        className="pointer-events-none absolute inset-0 opacity-[0.42] dark:opacity-[0.38] bg-[repeating-linear-gradient(-45deg,transparent,transparent_4px,rgb(148_163_184/0.2)_4px,rgb(148_163_184/0.2)_8px)]"
                      />
                    ) : null}
                    <div className="relative z-[1] flex flex-col min-h-0 h-full">
                      {/* Date number */}
                      <div className="flex items-center justify-between mb-1">
                        <div
                          className={`text-xs font-semibold leading-none ${
                            today
                              ? "min-w-[1.375rem] h-[1.375rem] rounded-full bg-teal-700 dark:bg-teal-600 text-white inline-flex items-center justify-center text-[10px] px-0.5"
                              : "text-gray-700 dark:text-gray-300 pl-0.5"
                          } ${!day.inMonth ? "text-gray-400 dark:text-gray-600" : ""}`}
                        >
                          {format(day.date, "d")}
                        </div>
                        {showMetrics && day.carCount > 0 && (
                          <span className={`text-[10px] font-bold tabular-nums ${CAPACITY_TEXT[capColor]}`}>
                            {day.carCount}
                          </span>
                        )}
                      </div>

                      {/* Revenue + capacity for in-month open days with cars */}
                      {showMetrics && day.carCount > 0 && (
                        <div className="space-y-1">
                          {/* Projected revenue */}
                          <div className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 tabular-nums">
                            {formatCurrency(dayProjection.projectedRevenue)}
                          </div>

                          {/* Capacity bar */}
                          <div className="flex items-center gap-1">
                            <div className="flex-1 h-1 rounded-full bg-gray-200/60 dark:bg-gray-700/40 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${CAPACITY_BAR[capColor]}`}
                                style={{ width: `${day.capacityPct}%` }}
                              />
                            </div>
                            <span className={`text-[8px] font-semibold tabular-nums ${CAPACITY_TEXT[capColor]}`}>
                              {day.capacityPct}%
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Appointment preview lines */}
                      {showPreviews && (
                        <div className="mt-1 space-y-0.5">
                          {previewsToShow.map((appt) => {
                            const st = normalizeStatus(appt.status);
                            const cfg = STATUS_CONFIG[st];
                            const name = getCustomerName(appt);
                            return (
                              <div
                                key={appt._id}
                                className="flex items-center gap-1 min-w-0"
                              >
                                <span className={`shrink-0 w-1.5 h-1.5 rounded-full self-center ${cfg.stripe}`} />
                                <span className={calendarAppointmentCustomerNameClass}>
                                  {name || t("appointment")}
                                </span>
                              </div>
                            );
                          })}
                          {moreCount > 0 ? (
                            <div className="text-xs font-semibold text-teal-700 dark:text-teal-400 truncate">
                              {t("moreAppointments", { count: moreCount })}
                            </div>
                          ) : null}
                        </div>
                      )}

                      {/* Closed label */}
                      {day.inMonth && !day.isOpen && (
                        <div className="text-[9px] text-gray-500 dark:text-gray-500 mt-0.5 font-medium">
                          {t("closed")}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Weekly summary cell */}
              <div className="border-b border-l border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/30 p-1.5 flex flex-col justify-center">
                {week.totalCars > 0 ? (
                  <div className="space-y-1">
                    {/* Car count */}
                    <div className="flex items-center gap-1 flex-wrap">
                      <CalendarDays className="w-3 h-3 text-gray-400 shrink-0" />
                      <span className="text-[11px] font-bold text-gray-900 dark:text-gray-100 tabular-nums">
                        {week.totalCars}
                      </span>
                      <span className="text-[9px] text-gray-400 dark:text-gray-500">{t("carsLabel")}</span>
                    </div>

                    {/* Revenue */}
                    <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {formatCurrency(weekProjection.projectedRevenue)}
                    </div>

                    {/* Capacity */}
                    <div className="flex items-center gap-1">
                      <div className="flex-1 h-1 rounded-full bg-gray-200/60 dark:bg-gray-700/40 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${CAPACITY_BAR[weekCapColor]}`}
                          style={{ width: `${week.avgCapacity}%` }}
                        />
                      </div>
                      <span className={`text-[8px] font-semibold tabular-nums ${CAPACITY_TEXT[weekCapColor]}`}>
                        {week.avgCapacity}%
                      </span>
                    </div>
                  </div>
                ) : (
                  <span className="text-[9px] text-gray-400 dark:text-gray-500">—</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {dayPopover && dayPopover.appointments.length > 0 ? (
        <MonthDayPopover
          anchorRect={dayPopover.anchorRect}
          date={dayPopover.date}
          appointments={dayPopover.appointments}
          viewportRect={flyOutViewport}
          onMouseEnter={keepDayPopoverOpen}
          onMouseLeave={scheduleDayPopoverHide}
          onAppointmentClick={handleMonthDayAppointmentClick}
          onAppointmentDoubleClick={(appointment) => {
            setPinnedAppt(null);
            setDayPopover(null);
            onAppointmentDoubleClick?.(appointment);
          }}
        />
      ) : null}

      {pinnedAppt ? (
        <AppointmentPopover
          appointment={pinnedAppt.appointment}
          anchorRect={pinnedAppt.rect}
          techs={techs}
          pinned
          onClose={handlePinnedPopoverClose}
          onContentClick={handlePinnedPopoverOpenDay}
          companyId={companyId}
          shopId={shopId}
        />
      ) : null}
    </div>
  );
}
