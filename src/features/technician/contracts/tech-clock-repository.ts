import type {
  ActiveServiceTimer,
  AttendanceLogStatsResponse,
  ClockStatusResponse,
  ClockUpdateBody,
  ClockUpdateResponse,
  DetailedAttendanceLogListResponse,
  WeeklyAttendanceResponse,
} from "../types";

interface RequestScope {
  companyId?: string | null;
  shopId?: string | null;
}

/**
 * Data operations for clock-in/out, attendance logs, and timesheets.
 */
export interface TechClockRepository {
  getClockStatus(scope?: RequestScope): Promise<ClockStatusResponse>;

  updateClockStatus(
    body: ClockUpdateBody,
    scope?: RequestScope
  ): Promise<ClockUpdateResponse>;

  getActiveServiceTimer(scope?: RequestScope): Promise<ActiveServiceTimer>;

  getWeeklyAttendance(
    techId: string,
    startDate: string,
    endDate: string,
    scope?: RequestScope
  ): Promise<WeeklyAttendanceResponse>;

  getDetailedAttendanceLogs(
    params: {
      techId: string;
      startDate: string;
      endDate: string;
      page?: number;
      limit?: number;
      sortField?: string;
      sortOrder?: 1 | -1;
      isDeleted?: boolean;
    },
    scope?: RequestScope
  ): Promise<DetailedAttendanceLogListResponse>;

  getAttendanceLogStats(
    techId: string,
    startDate: string,
    endDate: string,
    scope?: RequestScope
  ): Promise<AttendanceLogStatsResponse>;
}
