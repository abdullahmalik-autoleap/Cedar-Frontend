"use client";

import type {
  AttendanceLogStatsResponse,
  DetailedAttendanceLogListResponse,
} from "../../types";

const MOCK_DETAILED_LOGS: DetailedAttendanceLogListResponse = {
  techDetails: {
    _id: "mock-tech-1",
    clockedIn: true,
    firstName: "Mike",
    lastName: "Johnson",
    email: "mike.j@shop.com",
  },
  records: [
    {
      _id: "log-1",
      workType: "service",
      action: "start",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      service: "Oil Change",
      start: new Date(Date.now() - 3600_000).toISOString(),
      duration: 3600,
      technician: "mock-tech-1",
      order: "order-1",
      history: [],
    },
    {
      _id: "log-2",
      workType: "clock",
      action: "start",
      createdAt: new Date(Date.now() - 28800_000).toISOString(),
      updatedAt: new Date().toISOString(),
      service: "",
      start: new Date(Date.now() - 28800_000).toISOString(),
      duration: 28800,
      technician: "mock-tech-1",
      order: "",
      history: [],
    },
  ],
  metaData: { totalRecords: 2, page: 1, limit: 50 },
};

const MOCK_STATS: AttendanceLogStatsResponse = {
  _id: null,
  totalHoursWorked: 6.5,
  totalHoursClocked: 8,
  idleTime: 1.5,
  technician: "mock-tech-1",
};

export function useDetailedAttendanceLogs(
  _techId: string | undefined,
  _startDate: string,
  _endDate: string,
  _page: number = 1
) {
  return {
    data: MOCK_DETAILED_LOGS,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: async () => ({ data: MOCK_DETAILED_LOGS }),
  };
}

export function useAttendanceLogStats(
  _techId: string | undefined,
  _startDate: string,
  _endDate: string
) {
  return {
    data: MOCK_STATS,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: async () => ({ data: MOCK_STATS }),
  };
}
