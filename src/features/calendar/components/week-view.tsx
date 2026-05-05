"use client";

import { useMemo } from "react";
import { format, isToday, parseISO, getHours, getMinutes } from "date-fns";
import { getWeekDays, getHourSlots, getWorkingHoursForDay } from "@/features/calendar/lib/calendar-utils";
import type { Appointment, Tech, CalendarSettings } from "@/features/calendar/types";
import { AppointmentCard } from "./appointment-card";

interface WeekViewProps {
  currentDate: Date;
  appointments: Appointment[];
  techs: Tech[];
  calendarSettings: CalendarSettings[];
}

const HOUR_HEIGHT = 60;

export function WeekView({ currentDate, appointments, calendarSettings }: WeekViewProps) {
  const days = getWeekDays(currentDate);

  const { minHour, maxHour } = useMemo(() => {
    let min = 8, max = 18;
    for (const day of days) {
      const wh = getWorkingHoursForDay(day.getDay(), calendarSettings);
      if (wh.isOpen) {
        min = Math.min(min, wh.startHour);
        max = Math.max(max, wh.endHour);
      }
    }
    return { minHour: min, maxHour: max };
  }, [days, calendarSettings]);

  const hours = getHourSlots(minHour, maxHour);

  const appointmentsByDay = useMemo(() => {
    const map = new Map<string, Appointment[]>();
    for (const day of days) {
      const key = format(day, "yyyy-MM-dd");
      map.set(key, []);
    }
    for (const appt of appointments) {
      const apptDate = parseISO(appt.startDateTime);
      const key = format(apptDate, "yyyy-MM-dd");
      map.get(key)?.push(appt);
    }
    return map;
  }, [appointments, days]);

  return (
    <div className="flex flex-col h-full">
      <div className="grid grid-cols-[60px_repeat(6,1fr)] border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 sticky top-0 z-10">
        <div />
        {days.map((day) => (
          <div
            key={day.toISOString()}
            className="text-center py-2 border-l border-gray-200 dark:border-gray-700"
          >
            <div className="text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase">
              {format(day, "EEE")}
            </div>
            <div
              className={`text-lg font-semibold mt-0.5 ${
                isToday(day)
                  ? "w-8 h-8 rounded-full bg-teal-700 dark:bg-teal-600 text-white inline-flex items-center justify-center"
                  : "text-gray-900 dark:text-gray-100"
              }`}
            >
              {format(day, "d")}
            </div>
          </div>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-[60px_repeat(6,1fr)] min-h-0">
          {hours.map((hour) => (
            <div key={hour.toISOString()} className="contents">
              <div
                className="text-[10px] text-gray-400 dark:text-gray-500 text-right pr-2 pt-0 font-mono"
                style={{ height: HOUR_HEIGHT }}
              >
                {format(hour, "ha").toLowerCase()}
              </div>
              {days.map((day) => {
                const dayKey = format(day, "yyyy-MM-dd");
                const hourNum = getHours(hour);
                const dayAppts = (appointmentsByDay.get(dayKey) || []).filter((a) => {
                  const h = getHours(parseISO(a.startDateTime));
                  return h === hourNum;
                });
                const wh = getWorkingHoursForDay(day.getDay(), calendarSettings);
                const isNonWorking = !wh.isOpen || hourNum < wh.startHour || hourNum >= wh.endHour;

                return (
                  <div
                    key={`${dayKey}-${hourNum}`}
                    className={`border-l border-t border-gray-100 dark:border-gray-800 relative ${
                      isNonWorking ? "bg-slate-50/50 dark:bg-gray-900/50" : ""
                    }`}
                    style={{ height: HOUR_HEIGHT }}
                  >
                    {dayAppts.map((appt) => {
                      const startMin = getMinutes(parseISO(appt.startDateTime));
                      const endTime = parseISO(appt.endDateTime);
                      const durationMin =
                        (endTime.getTime() - parseISO(appt.startDateTime).getTime()) / 60000;
                      const top = (startMin / 60) * HOUR_HEIGHT;
                      const height = Math.max((durationMin / 60) * HOUR_HEIGHT, 24);

                      return (
                        <div
                          key={appt._id}
                          className="absolute left-0.5 right-0.5 z-10"
                          style={{ top, height }}
                        >
                          <AppointmentCard appointment={appt} compact />
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
