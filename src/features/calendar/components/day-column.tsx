"use client";

import { useMemo } from "react";
import { format, isToday } from "date-fns";
import type { Appointment, Tech, CalendarSettings } from "@/features/calendar/types";
import {
  layoutAppointmentsForTechColumn,
  calculateDayCapacity,
} from "@/features/calendar/lib/timeline-utils";
import { getWorkingHoursForDay } from "@/features/calendar/lib/calendar-utils";
import { CapacityIndicator } from "./capacity-indicator";
import { TimelineBlock } from "./timeline-block";
import { NowIndicator } from "./now-indicator";

interface DayColumnProps {
  day: Date;
  appointments: Appointment[];
  techs: Tech[];
  calendarSettings: CalendarSettings[];
  onAppointmentHover?: (appt: Appointment, rect: DOMRect) => void;
  onAppointmentHoverEnd?: () => void;
  onDayClick?: (day: Date) => void;
}

export function DayColumn({
  day,
  appointments,
  techs,
  calendarSettings,
  onAppointmentHover,
  onAppointmentHoverEnd,
  onDayClick,
}: DayColumnProps) {
  const today = isToday(day);
  const wh = getWorkingHoursForDay(day.getDay(), calendarSettings);

  const { blocks, capacity, hourTicks } = useMemo(() => {
    const dayStart = wh.startHour;
    const dayEnd = wh.endHour;

    const positioned = wh.isOpen
      ? layoutAppointmentsForTechColumn(appointments, dayStart, dayEnd)
      : [];

    const cap = calculateDayCapacity(appointments, dayStart, dayEnd, techs.length);

    const ticks: number[] = [];
    for (let h = dayStart; h <= dayEnd; h++) {
      ticks.push(h);
    }

    return { blocks: positioned, capacity: cap, hourTicks: ticks };
  }, [appointments, wh, techs.length]);

  const dayStart = wh.startHour;
  const dayEnd = wh.endHour;
  const totalMinutes = (dayEnd - dayStart) * 60;
  const PIXELS_PER_HOUR = 56;
  const timelineHeight = (dayEnd - dayStart) * PIXELS_PER_HOUR;

  return (
    <div
      className={`flex flex-col min-w-0 ${
        today
          ? "bg-teal-50/40 dark:bg-teal-950/20"
          : ""
      }`}
    >
      {/* Day header */}
      <div
        className="px-2 py-2 text-center border-b border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-gray-800/50 transition-colors"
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

        <div className="mt-1.5">
          <CapacityIndicator
            percentage={capacity.percentage}
            appointmentCount={capacity.appointmentCount}
          />
        </div>
      </div>

      {/* Timeline body */}
      {!wh.isOpen ? (
        <div className="flex-1 flex items-center justify-center bg-gray-50/50 dark:bg-gray-900/30">
          <span className="text-[10px] text-gray-400 dark:text-gray-600 -rotate-90 whitespace-nowrap select-none">
            Closed
          </span>
        </div>
      ) : (
        <div className="relative" style={{ height: timelineHeight }}>
          {/* Hour tick marks */}
          {hourTicks.map((hour) => {
            const pct = ((hour - dayStart) * 60 / totalMinutes) * 100;
            return (
              <div
                key={hour}
                className="absolute left-0 right-0 pointer-events-none"
                style={{ top: `${pct}%` }}
              >
                <div className="border-t border-gray-100 dark:border-gray-800" />
              </div>
            );
          })}

          {/* Now indicator for today */}
          {today && (
            <NowIndicator dayStartHour={dayStart} dayEndHour={dayEnd} />
          )}

          {/* Appointment blocks */}
          <div className="absolute inset-0 px-1 py-0.5">
            {blocks.map((block) => {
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
                    dayOffBackdrop={isBackdrop}
                    onHover={onAppointmentHover}
                    onHoverEnd={onAppointmentHoverEnd}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
