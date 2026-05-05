// ── Tech Employee / Clock ──────────────────────────────────────

export interface TechEmployeePrivilege {
  privilegeId: string;
  title: string;
  label?: string;
  isActive: boolean;
  permitted: boolean;
}

export interface TechCommissionMetric {
  serviceMetricType: {
    labor: { appliesOn: string; rate: number };
    nonLabor: { appliesOn: string; rate: number };
  };
  _id: string;
  name: string;
  metricType: string;
}

export interface TechEmployee {
  _id: string;
  externalId?: string;
  companyId?: string;
  shopId?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
  initials: string;
  rate: number;
  flatRate: number;
  clockedIn: boolean;
  isInActive: boolean;
  isWorkAsTechEnabled: boolean;
  isDemo: boolean;
  selected: boolean;
  registrationNumber: string;
  partnerId: string;
  hasMultiLocationAccess: boolean;
  hasAudibleNotifications: boolean;
  preferredLanguage?: string;
  image?: string;
  privileges: TechEmployeePrivilege[];
  commissionTech?: TechCommissionMetric;
  commissionAdvisor?: TechCommissionMetric;
}

export interface ClockInRecord {
  _id: string;
  employeeId: string;
  employeeName: string;
  isInProgress: boolean;
  start: string;
  action: string;
  workType: string;
  createdAt: string;
}

export interface ClockStatusResponse {
  clockIn: ClockInRecord | null;
  employee: TechEmployee;
}

export interface ClockUpdateBody {
  isClockIn: boolean;
  forceUpdate: boolean;
}

export interface ClockUpdateResponse {
  service: { title: string; _id: string } | null;
  isInProgress: boolean;
}

// ── Attendance / Timesheet ─────────────────────────────────────

export interface TimesheetPerDay {
  dayOfWeek: number;
  clockedHours: number;
}

export interface AttendanceEmployee {
  _id: string;
  employee: {
    _id: string;
    role: string;
    firstName: string;
    lastName: string;
  };
  timesheetsPerDay: TimesheetPerDay[];
}

export interface WeeklyAttendanceResponse {
  records: AttendanceEmployee[];
  metaData: {
    totalRecords: number;
    page: number | null;
    limit: number;
  };
}

export interface ServiceTimeLog {
  _id: string;
  title?: string;
  employeeName?: string;
  orderId?: string;
  workId?: string;
  workType: string;
  isInProgress: boolean;
  start: string;
  end?: string;
}

export interface ActiveServiceTimer {
  currentActiveService: Record<string, unknown> | null;
  totalTimeSpent: number;
  timeLogs: ServiceTimeLog[];
}

// ── Detailed Attendance Logs ─────────────────────────────────────

export interface DetailedAttendanceLogRecord {
  _id: string;
  workType: string;
  action: string;
  createdAt: string;
  updatedAt: string;
  splitField?: string;
  service: string;
  start: string;
  duration: number;
  technician: string;
  order: string;
  history: unknown[];
  workId?: string;
  end?: string;
  orderId?: string;
  code?: string;
}

export interface DetailedAttendanceLogListResponse {
  techDetails: {
    _id: string;
    clockedIn: boolean;
    firstName: string;
    lastName: string;
    email: string;
  };
  records: DetailedAttendanceLogRecord[];
  metaData: {
    totalRecords: number;
    page: string | number;
    limit: number;
  };
}

export interface AttendanceLogStatsResponse {
  _id: null;
  totalHoursWorked: number;
  totalHoursClocked: number;
  idleTime: number;
  technician: string;
}
