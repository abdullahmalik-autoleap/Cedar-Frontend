"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  appointmentVisibleForTechSelection,
  filterStateByShop,
  logCalendarScopeDebug,
} from "@/features/calendar/lib/calendar-shop-scope";
import {
  getDateRange,
  getCenteredThreeWeekRange,
  navigateDate,
} from "@/features/calendar/lib/calendar-utils";

import type { CalendarState, CalendarView, Appointment } from "../types";
import { MOCK_CALENDAR_STATE, MOCK_APPOINTMENTS } from "../lib/mock-data";

interface UseCalendarOptions {
  shopsCount: number;
  selectedShopId: string | null;
  selectedCompanyId: string | null;
  companyScopeUsesShopIdFallback: boolean;
  locationLoading: boolean;
  switching: boolean;
  markLocationSwitchComplete: () => void;
}

export function useCalendar({
  shopsCount,
  selectedShopId,
  selectedCompanyId,
  companyScopeUsesShopIdFallback,
  locationLoading,
  switching,
  markLocationSwitchComplete,
}: UseCalendarOptions) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<CalendarView>("week");
  const [selectedTechs, setSelectedTechs] = useState<Set<string>>(new Set());
  const techFilterUserAdjustedRef = useRef(false);
  const prevShopIdRef = useRef<string | null>(null);

  const strictUnknownShopMetadata = shopsCount > 1;

  useEffect(() => {
    if (!selectedShopId) return;
    const prev = prevShopIdRef.current;
    prevShopIdRef.current = selectedShopId;
    const isSwitch = prev !== null && prev !== selectedShopId;
    if (isSwitch) {
      techFilterUserAdjustedRef.current = false;
    }
  }, [selectedShopId]);

  const calendarState: CalendarState | null =
    locationLoading || selectedShopId == null
      ? null
      : (() => {
          if (selectedShopId == null) return MOCK_CALENDAR_STATE;
          return filterStateByShop(MOCK_CALENDAR_STATE, selectedShopId, {
            strictUnknownShopMetadata,
          });
        })();

  useEffect(() => {
    if (!calendarState || !selectedShopId) return;
    logCalendarScopeDebug({
      event: "calendarStateLoaded",
      selectedShopId,
      selectedCompanyId,
      companyScopeUsesShopIdFallback,
      strictUnknownShopMetadata,
      techCountAfter: calendarState.techs.length,
    });
    const allLaneIds = [
      ...calendarState.techs
        .filter((tech) => !tech.isInActive)
        .map((tech) => tech._id),
      "unassigned-techs",
    ];
    const allTechnicians = new Set(allLaneIds);
    if (!techFilterUserAdjustedRef.current) {
      queueMicrotask(() => setSelectedTechs(allTechnicians));
    }
  }, [
    calendarState,
    selectedShopId,
    selectedCompanyId,
    companyScopeUsesShopIdFallback,
    strictUnknownShopMetadata,
  ]);

  useEffect(() => {
    if (!switching) return;
    if (!calendarState) return;
    markLocationSwitchComplete();
  }, [switching, calendarState, markLocationSwitchComplete]);

  const appointments: Appointment[] =
    locationLoading || selectedShopId == null ? [] : MOCK_APPOINTMENTS;

  const activeTechs =
    calendarState?.techs.filter(
      (tech) => selectedTechs.has(tech._id) && !tech.isInActive
    ) ?? [];

  const filteredAppointments = appointments.filter((appt) =>
    appointmentVisibleForTechSelection(appt, selectedTechs)
  );

  const handleNavigate = (direction: "prev" | "next") => {
    setCurrentDate((d) => navigateDate(d, view, direction));
  };

  const handleToday = () => setCurrentDate(new Date());

  const handleTechToggle = (techId: string) => {
    techFilterUserAdjustedRef.current = true;
    setSelectedTechs((prev) => {
      const next = new Set(prev);
      if (next.has(techId)) next.delete(techId);
      else next.add(techId);
      return next;
    });
  };

  const retryCalendarState = useCallback(() => {
    // no-op in mock mode
  }, []);

  return {
    currentDate,
    setCurrentDate,
    view,
    setView,
    calendarState,
    calendarStateError: false,
    retryCalendarState,
    calendarStateFetching: false,
    calendarStatePending: locationLoading,
    appointments: filteredAppointments,
    appointmentsLoading: false,
    activeTechs,
    selectedTechs,
    handleNavigate,
    handleToday,
    handleTechToggle,
  };
}
