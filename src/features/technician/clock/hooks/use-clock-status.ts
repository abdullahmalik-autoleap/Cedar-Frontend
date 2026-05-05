"use client";

import { useCallback } from "react";

import type {
  ActiveServiceTimer,
  ClockStatusResponse,
  WeeklyAttendanceResponse,
} from "../../types";

const MOCK_CLOCK_STATUS: ClockStatusResponse = {
  clockIn: {
    _id: "clock-in-1",
    employeeId: "mock-tech-1",
    employeeName: "Mike Johnson",
    isInProgress: true,
    start: new Date(Date.now() - 28800_000).toISOString(),
    action: "start",
    workType: "clock",
    createdAt: new Date(Date.now() - 28800_000).toISOString(),
  },
  employee: {
    _id: "mock-tech-1",
    firstName: "Mike",
    lastName: "Johnson",
    email: "mike.j@shop.com",
    phone: "555-0101",
    role: "technician",
    initials: "MJ",
    rate: 35,
    flatRate: 0,
    clockedIn: true,
    isInActive: false,
    isWorkAsTechEnabled: true,
    isDemo: false,
    selected: true,
    registrationNumber: "T-001",
    partnerId: "partner-1",
    hasMultiLocationAccess: false,
    hasAudibleNotifications: true,
    preferredLanguage: "en",
    privileges: [],
  },
};

const MOCK_ACTIVE_TIMER: ActiveServiceTimer = {
  currentActiveService: null,
  totalTimeSpent: 0,
  timeLogs: [],
};

const MOCK_WEEKLY_ATTENDANCE: WeeklyAttendanceResponse = {
  records: [
    {
      _id: "att-1",
      employee: {
        _id: "mock-tech-1",
        role: "technician",
        firstName: "Mike",
        lastName: "Johnson",
      },
      timesheetsPerDay: [
        { dayOfWeek: 1, clockedHours: 8 },
        { dayOfWeek: 2, clockedHours: 7.5 },
        { dayOfWeek: 3, clockedHours: 8 },
        { dayOfWeek: 4, clockedHours: 8.5 },
        { dayOfWeek: 5, clockedHours: 7 },
        { dayOfWeek: 6, clockedHours: 0 },
        { dayOfWeek: 0, clockedHours: 0 },
      ],
    },
  ],
  metaData: { totalRecords: 1, page: null, limit: 50 },
};

export function useClockStatus() {
  return {
    data: MOCK_CLOCK_STATUS,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: async () => ({ data: MOCK_CLOCK_STATUS }),
  };
}

export function useClockToggle() {
  const mutate = useCallback((_isClockIn: boolean) => {}, []);
  return {
    mutate,
    mutateAsync: async (_isClockIn: boolean) => ({
      service: null,
      isInProgress: false,
    }),
    isPending: false,
    isError: false,
    isSuccess: false,
    error: null,
    data: undefined,
    reset: () => {},
  };
}

export function useActiveServiceTimer() {
  return {
    data: MOCK_ACTIVE_TIMER,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: async () => ({ data: MOCK_ACTIVE_TIMER }),
  };
}

export function useWeeklyAttendance(
  _techId: string | undefined,
  _startDate: string,
  _endDate: string
) {
  return {
    data: MOCK_WEEKLY_ATTENDANCE,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: async () => ({ data: MOCK_WEEKLY_ATTENDANCE }),
  };
}

export function useServerTime() {
  return {
    data: new Date().toISOString(),
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: async () => ({ data: new Date().toISOString() }),
  };
}

export function isClockedIn(data: ClockStatusResponse | undefined): boolean {
  return data?.employee?.clockedIn ?? false;
}

export function getClockInStart(
  data: ClockStatusResponse | undefined
): string | null {
  return data?.clockIn?.start ?? null;
}
