"use client";

import { useMemo } from "react";
import { format, isToday, parseISO, getHours, getMinutes } from "date-fns";
import { getHourSlots, getWorkingHoursForDay } from "@/features/calendar/lib/calendar-utils";
import type { Appointment, Tech, CalendarSettings } from "@/features/calendar/types";
import { AppointmentCard } from "./appointment-card";

interface DayViewProps {
  currentDate: Date;
  appointments: Appointment[];
  techs: Tech[];
  calendarSettings: CalendarSettings[];
  loading: boolean;
}

const HOUR_HEIGHT = 64;

export function DayView({ currentDate, appointments, techs, calendarSettings }: DayViewProps) {
  const wh = getWorkingHoursForDay(currentDate.getDay(), calendarSettings);
  const hours = getHourSlots(wh.startHour, wh.endHour);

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

  const columns = techs.length > 0 ? techs : [{ _id: "all", firstName: "All", lastName: "", initials: "AL" } as Tech];

  return (
    <div className="flex flex-col h-full">
      <div
        className="grid border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 sticky top-0 z-10"
        style={{ gridTemplateColumns: `60px repeat(${columns.length}, 1fr)` }}
      >
        <div className="py-2 text-center">
          <div className="text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase">
            {format(currentDate, "EEE")}
          </div>
          <div
            className={`text-lg font-semibold mt-0.5 ${
              isToday(currentDate)
                ? "w-8 h-8 rounded-full bg-teal-700 dark:bg-teal-600 text-white inline-flex items-center justify-center"
                : ""
            }`}
          >
            {format(currentDate, "d")}
          </div>
        </div>
        {columns.map((tech) => (
          <div
            key={tech._id}
            className="text-center py-2 border-l border-gray-200 dark:border-gray-700"
          >
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 dark:bg-gray-800 text-[10px] font-semibold uppercase">
              {tech.initials}
            </span>
            <div className="text-xs font-medium mt-0.5 text-gray-700 dark:text-gray-300">
              {tech.firstName} {tech.lastName.charAt(0)}.
            </div>
          </div>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto">
        <div
          className="grid min-h-0"
          style={{ gridTemplateColumns: `60px repeat(${columns.length}, 1fr)` }}
        >
          {hours.map((hour) => {
            const hourNum = getHours(hour);
            return (
              <div key={hour.toISOString()} className="contents">
                <div
                  className="text-[10px] text-gray-400 dark:text-gray-500 text-right pr-2 font-mono"
                  style={{ height: HOUR_HEIGHT }}
                >
                  {format(hour, "ha").toLowerCase()}
                </div>
                {columns.map((tech) => {
                  const cellAppts = dayAppts.filter((a) => {
                    const h = getHours(parseISO(a.startDateTime));
                    if (h !== hourNum) return false;
                    if (columns.length === 1) return true;
                    if (!a.techs || a.techs.length === 0) return tech._id === "unassigned-techs";
                    return a.techs.some((t) => t.techId === tech._id);
                  });

                  return (
                    <div
                      key={`${tech._id}-${hourNum}`}
                      className="border-l border-t border-gray-100 dark:border-gray-800 relative"
                      style={{ height: HOUR_HEIGHT }}
                    >
                      {cellAppts.map((appt) => {
                        const startMin = getMinutes(parseISO(appt.startDateTime));
                        const endTime = parseISO(appt.endDateTime);
                        const durationMin =
                          (endTime.getTime() - parseISO(appt.startDateTime).getTime()) / 60000;
                        const top = (startMin / 60) * HOUR_HEIGHT;
                        const height = Math.max((durationMin / 60) * HOUR_HEIGHT, 28);

                        return (
                          <div
                            key={appt._id}
                            className="absolute left-0.5 right-0.5 z-10"
                            style={{ top, height }}
                          >
                            <AppointmentCard appointment={appt} />
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
