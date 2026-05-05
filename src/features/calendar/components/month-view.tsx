"use client";

import { useMemo } from "react";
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
} from "date-fns";
import type { Appointment } from "@/features/calendar/types";
import { AppointmentCard } from "./appointment-card";

interface MonthViewProps {
  currentDate: Date;
  appointments: Appointment[];
  onDateClick: (date: Date) => void;
}

export function MonthView({ currentDate, appointments, onDateClick }: MonthViewProps) {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const appointmentsByDay = useMemo(() => {
    const map = new Map<string, Appointment[]>();
    for (const appt of appointments) {
      const key = format(parseISO(appt.startDateTime), "yyyy-MM-dd");
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(appt);
    }
    return map;
  }, [appointments]);

  const weeks: Date[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  return (
    <div className="flex flex-col h-full">
      <div className="grid grid-cols-7 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
          <div
            key={day}
            className="text-center py-2 text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="flex-1 grid grid-cols-7 auto-rows-fr">
        {days.map((day) => {
          const key = format(day, "yyyy-MM-dd");
          const dayAppts = appointmentsByDay.get(key) || [];
          const inMonth = isSameMonth(day, currentDate);

          return (
            <div
              key={key}
              onClick={() => onDateClick(day)}
              className={`border-b border-r border-gray-100 dark:border-gray-800 p-1 cursor-pointer hover:bg-slate-50 dark:hover:bg-gray-800/50 min-h-[80px] ${
                !inMonth ? "opacity-40" : ""
              }`}
            >
              <div
                className={`text-xs font-medium mb-1 ${
                  isToday(day)
                    ? "w-6 h-6 rounded-full bg-teal-700 dark:bg-teal-600 text-white inline-flex items-center justify-center"
                    : "text-gray-700 dark:text-gray-300 pl-1"
                }`}
              >
                {format(day, "d")}
              </div>
              <div className="space-y-0.5">
                {dayAppts.slice(0, 3).map((appt) => (
                  <AppointmentCard key={appt._id} appointment={appt} minimal />
                ))}
                {dayAppts.length > 3 && (
                  <div className="text-[10px] text-gray-500 dark:text-gray-400 pl-1">
                    +{dayAppts.length - 3} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
