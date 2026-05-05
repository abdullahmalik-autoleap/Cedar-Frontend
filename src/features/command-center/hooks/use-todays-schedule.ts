"use client";

import { useCallback, useMemo } from "react";

import { MOCK_APPOINTMENTS, MOCK_TECHS } from "../lib/mock-data";
import { toTodayScheduleViewModel } from "../lib/schedule-utils";

export const useTodaysSchedule = () => {
  const techNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const tech of MOCK_TECHS) {
      const display = `${tech.firstName} ${tech.lastName.charAt(0)}.`.trim();
      map.set(tech._id, display);
    }
    return map;
  }, []);

  const schedule = useMemo(
    () => toTodayScheduleViewModel(MOCK_APPOINTMENTS, new Date()),
    []
  );

  return {
    schedule,
    techNameMap,
    pendingRequests: [] as typeof MOCK_APPOINTMENTS,
    isLoading: false,
    isFetching: false,
    error: null,
    refetch: useCallback(() => {}, []),
  };
};
