/**
 * Large module: overlap packing, lane layout, and capacity helpers are one geometric model
 * (documented exception to the ~80-line utility guideline in frontend rules).
 */
import { parseISO, differenceInMinutes, format } from "date-fns";
import type { Appointment } from "../types";

// --- Overlap / column-packing layout ---

export interface PositionedBlock {
  appointment: Appointment;
  top: number;
  height: number;
  column: number;
  /** @deprecated Global lane count for the whole day — prefer localColumns + lane*Pct for width. */
  totalColumns: number;
  /** Peak concurrent lanes for this pack (column width = 100% / localColumns for every block). */
  localColumns: number;
  /** Left edge within the tech column (0–100); equal overlap lanes (column / localColumns). */
  laneLeftPct: number;
  /** Width within the tech column (0–100); 100 / localColumns so long jobs don’t hog width. */
  laneWidthPct: number;
  /** Day/week: full-day off block drawn behind other appointments in the same column. */
  isDayOffBackdrop?: boolean;
}

export function layoutAppointments(
  appointments: Appointment[],
  dayStart: number,
  dayEnd: number
): PositionedBlock[] {
  const totalMinutes = (dayEnd - dayStart) * 60;
  if (totalMinutes <= 0 || appointments.length === 0) return [];

  const MIN_HEIGHT_PCT = 3.5;

  const items = appointments
    .map((appt) => {
      const start = parseISO(appt.startDateTime);
      const end = parseISO(appt.endDateTime);
      const startMin = (start.getHours() - dayStart) * 60 + start.getMinutes();
      const durationMin = Math.max(differenceInMinutes(end, start), 15);
      const top = Math.max((startMin / totalMinutes) * 100, 0);
      const height = Math.max((durationMin / totalMinutes) * 100, MIN_HEIGHT_PCT);
      return { appointment: appt, top, height, bottom: top + height };
    })
    .sort((a, b) => a.top - b.top || b.height - a.height);

  const columns: { bottom: number }[][] = [];

  const positioned: (typeof items[number] & { column: number })[] = [];

  for (const item of items) {
    let placed = false;
    for (let col = 0; col < columns.length; col++) {
      const bucket = columns[col];
      if (bucket === undefined) continue;
      const fits = bucket.every((existing) => item.top >= existing.bottom);
      if (fits) {
        bucket.push({ bottom: item.bottom });
        positioned.push({ ...item, column: col });
        placed = true;
        break;
      }
    }
    if (!placed) {
      columns.push([{ bottom: item.bottom }]);
      positioned.push({ ...item, column: columns.length - 1 });
    }
  }

  const totalColumns = columns.length || 1;
  const globalLaneCount = totalColumns;
  return positioned.map((block) => ({
    appointment: block.appointment,
    top: block.top,
    height: block.height,
    column: block.column,
    totalColumns,
    localColumns: globalLaneCount,
    laneLeftPct: (block.column / globalLaneCount) * 100,
    laneWidthPct: 100 / globalLaneCount,
  }));
}

// --- Full-day "Off" detection (shared by day + week layout) ---

function appointmentLabelForOffDetection(appt: Appointment): string {
  const name = appt.customer?.displayName || appt.customer?.fullName || "";
  return `${appt.title || ""} ${name}`.toLowerCase();
}

/**
 * Detects all-day (or near-all-day) appointments shops use to mark a bay/tech "Off".
 * These are laid out as a backdrop so real appointments stack on top.
 */
export function isWeekDayOffBackdropCandidate(
  appt: Appointment,
  dayStart: number,
  dayEnd: number
): boolean {
  const totalMinutes = (dayEnd - dayStart) * 60;
  if (totalMinutes <= 0) return false;

  const start = parseISO(appt.startDateTime);
  const end = parseISO(appt.endDateTime);
  const startMin = (start.getHours() - dayStart) * 60 + start.getMinutes();
  const durationMin = Math.max(differenceInMinutes(end, start), 15);
  const coverage = durationMin / totalMinutes;
  const topPct = Math.max((startMin / totalMinutes) * 100, 0);
  const heightPct = Math.max((durationMin / totalMinutes) * 100, 3.5);

  /** Strict: nearly whole shop day */
  const spansMost =
    coverage >= 0.82 || (topPct <= 4 && topPct + heightPct >= 96);
  /** Relaxed: long "off block" hacks that end slightly short of 82% vs grid */
  const spansHeavy =
    coverage >= 0.68 || (topPct <= 6 && topPct + heightPct >= 94);

  if (!spansHeavy && !spansMost) return false;

  const label = appointmentLabelForOffDetection(appt);
  const titleTrim = (appt.title || "").trim();

  const titleOff =
    /^off\b/i.test(titleTrim) ||
    /^day\s*off/i.test(titleTrim) ||
    /off\s*block|day\s*off\s*block/i.test(titleTrim);

  const labelOff =
    /\boff\b/.test(label) ||
    /\bpto\b|time\s*off|out\s*of\s*office|\booo\b/i.test(label);

  if (titleOff || labelOff) return true;

  return false;
}

/** Day view per-tech column: strips full-day "Off" hacks from column packing and draws them as a backdrop layer. */
export function layoutAppointmentsForTechColumn(
  appointments: Appointment[],
  dayStart: number,
  dayEnd: number
): PositionedBlock[] {
  const totalMinutes = (dayEnd - dayStart) * 60;
  if (totalMinutes <= 0 || appointments.length === 0) return [];

  const MIN_HEIGHT_PCT = 3.5;

  const backdropAppts: Appointment[] = [];
  const packAppts: Appointment[] = [];
  for (const a of appointments) {
    if (isWeekDayOffBackdropCandidate(a, dayStart, dayEnd)) {
      backdropAppts.push(a);
    } else {
      packAppts.push(a);
    }
  }

  const backdropBlocks: PositionedBlock[] = backdropAppts.map((appt) => {
    const start = parseISO(appt.startDateTime);
    const end = parseISO(appt.endDateTime);
    const startMin = (start.getHours() - dayStart) * 60 + start.getMinutes();
    const durationMin = Math.max(differenceInMinutes(end, start), 15);
    const top = Math.max((startMin / totalMinutes) * 100, 0);
    const height = Math.max((durationMin / totalMinutes) * 100, MIN_HEIGHT_PCT);
    return {
      appointment: appt,
      top,
      height,
      column: 0,
      totalColumns: 1,
      localColumns: 1,
      laneLeftPct: 0,
      laneWidthPct: 100,
      isDayOffBackdrop: true,
    };
  });

  const items = packAppts
    .map((appt) => {
      const start = parseISO(appt.startDateTime);
      const end = parseISO(appt.endDateTime);
      const startMin = (start.getHours() - dayStart) * 60 + start.getMinutes();
      const durationMin = Math.max(differenceInMinutes(end, start), 15);
      const top = Math.max((startMin / totalMinutes) * 100, 0);
      const height = Math.max((durationMin / totalMinutes) * 100, MIN_HEIGHT_PCT);
      return { appointment: appt, top, height, bottom: top + height };
    })
    .sort((a, b) => a.top - b.top || b.height - a.height);

  const columns: { bottom: number }[][] = [];
  const positioned: (typeof items[number] & { column: number })[] = [];

  for (const item of items) {
    let placed = false;
    for (let col = 0; col < columns.length; col++) {
      const bucket = columns[col];
      if (bucket === undefined) continue;
      const fits = bucket.every((existing) => item.top >= existing.bottom);
      if (fits) {
        bucket.push({ bottom: item.bottom });
        positioned.push({ ...item, column: col });
        placed = true;
        break;
      }
    }
    if (!placed) {
      columns.push([{ bottom: item.bottom }]);
      positioned.push({ ...item, column: columns.length - 1 });
    }
  }

  const totalColumns = columns.length || 1;
  const globalLaneCount = totalColumns;

  const normalBlocks: PositionedBlock[] = positioned.map((block) => ({
    appointment: block.appointment,
    top: block.top,
    height: block.height,
    column: block.column,
    totalColumns,
    localColumns: globalLaneCount,
    laneLeftPct: (block.column / globalLaneCount) * 100,
    laneWidthPct: 100 / globalLaneCount,
    isDayOffBackdrop: false,
  }));


  return [...backdropBlocks, ...normalBlocks];
}

// --- Week view: equal-width overlap lanes (same math as day per-tech / unassigned columns). ---

export interface WeekPositionedBlock {
  appointment: Appointment;
  top: number;
  height: number;
  column: number;
  /** Peak concurrent lanes that day (width = 100% / localColumns for every block). */
  localColumns: number;
  /** Left edge within the day column (0–100). */
  laneLeftPct: number;
  /** Width within the day column (0–100). */
  laneWidthPct: number;
  /** Full-width layer; does not participate in overlap lanes. */
  isDayOffBackdrop?: boolean;
}

export function layoutAppointmentsWeek(
  appointments: Appointment[],
  dayStart: number,
  dayEnd: number
): WeekPositionedBlock[] {
  const totalMinutes = (dayEnd - dayStart) * 60;
  if (totalMinutes <= 0 || appointments.length === 0) return [];

  const MIN_HEIGHT_PCT = 3.5;

  const backdropAppts: Appointment[] = [];
  const packAppts: Appointment[] = [];
  for (const a of appointments) {
    if (isWeekDayOffBackdropCandidate(a, dayStart, dayEnd)) {
      backdropAppts.push(a);
    } else {
      packAppts.push(a);
    }
  }

  const backdropBlocks: WeekPositionedBlock[] = backdropAppts.map((appt) => {
    const start = parseISO(appt.startDateTime);
    const end = parseISO(appt.endDateTime);
    const startMin = (start.getHours() - dayStart) * 60 + start.getMinutes();
    const durationMin = Math.max(differenceInMinutes(end, start), 15);
    const top = Math.max((startMin / totalMinutes) * 100, 0);
    const height = Math.max((durationMin / totalMinutes) * 100, MIN_HEIGHT_PCT);
    return {
      appointment: appt,
      top,
      height,
      column: 0,
      localColumns: 1,
      laneLeftPct: 0,
      laneWidthPct: 100,
      isDayOffBackdrop: true,
    };
  });

  const items = packAppts
    .map((appt) => {
      const start = parseISO(appt.startDateTime);
      const end = parseISO(appt.endDateTime);
      const startMin = (start.getHours() - dayStart) * 60 + start.getMinutes();
      const durationMin = Math.max(differenceInMinutes(end, start), 15);
      const top = Math.max((startMin / totalMinutes) * 100, 0);
      const height = Math.max((durationMin / totalMinutes) * 100, MIN_HEIGHT_PCT);
      return { appointment: appt, top, height, bottom: top + height };
    })
    .sort((a, b) => a.top - b.top || b.height - a.height);

  const columns: { bottom: number }[][] = [];
  const positioned: (typeof items[number] & { column: number })[] = [];

  for (const item of items) {
    let placed = false;
    for (let col = 0; col < columns.length; col++) {
      const bucket = columns[col];
      if (bucket === undefined) continue;
      const fits = bucket.every((existing) => item.top >= existing.bottom);
      if (fits) {
        bucket.push({ bottom: item.bottom });
        positioned.push({ ...item, column: col });
        placed = true;
        break;
      }
    }
    if (!placed) {
      columns.push([{ bottom: item.bottom }]);
      positioned.push({ ...item, column: columns.length - 1 });
    }
  }

  const globalLaneCount = Math.max(columns.length, 1);

  const normalBlocks: WeekPositionedBlock[] = positioned.map((block) => ({
    appointment: block.appointment,
    top: block.top,
    height: block.height,
    column: block.column,
    localColumns: globalLaneCount,
    laneLeftPct: (block.column / globalLaneCount) * 100,
    laneWidthPct: 100 / globalLaneCount,
    isDayOffBackdrop: false,
  }));

  return [...backdropBlocks, ...normalBlocks];
}

// --- Capacity calculation ---

export interface DayCapacity {
  scheduledMinutes: number;
  availableMinutes: number;
  percentage: number;
  appointmentCount: number;
}

export function calculateDayCapacity(
  appointments: Appointment[],
  dayStart: number,
  dayEnd: number,
  techCount: number
): DayCapacity {
  const availableMinutes = (dayEnd - dayStart) * 60 * Math.max(techCount, 1);
  let scheduledMinutes = 0;

  for (const appt of appointments) {
    const start = parseISO(appt.startDateTime);
    const end = parseISO(appt.endDateTime);
    scheduledMinutes += Math.max(differenceInMinutes(end, start), 0);
  }

  const percentage = availableMinutes > 0
    ? Math.min(Math.round((scheduledMinutes / availableMinutes) * 100), 100)
    : 0;

  return {
    scheduledMinutes,
    availableMinutes,
    percentage,
    appointmentCount: appointments.length,
  };
}

export function capacityColor(percentage: number): "green" | "amber" | "red" {
  if (percentage >= 90) return "red";
  if (percentage >= 70) return "amber";
  return "green";
}

// --- Status color system ---

export type AppointmentStatus =
  | "scheduled"
  | "checked-in"
  | "in-progress"
  | "complete"
  | "no-show"
  | "cancelled"
  | "unknown";

const STATUS_NORMALIZE: Record<string, AppointmentStatus> = {
  scheduled: "scheduled",
  confirmed: "scheduled",
  "checked-in": "checked-in",
  "checked in": "checked-in",
  checkedin: "checked-in",
  waiting: "checked-in",
  "in-progress": "in-progress",
  "in progress": "in-progress",
  inprogress: "in-progress",
  started: "in-progress",
  complete: "complete",
  completed: "complete",
  done: "complete",
  "no-show": "no-show",
  noshow: "no-show",
  cancelled: "cancelled",
  canceled: "cancelled",
};

export function normalizeStatus(raw: string | undefined): AppointmentStatus {
  if (!raw) return "scheduled";
  return STATUS_NORMALIZE[raw.toLowerCase().trim()] ?? "scheduled";
}

export const STATUS_CONFIG: Record<
  AppointmentStatus,
  { stripe: string; bg: string; weekBg: string; badge: string; labelKey: string }
> = {
  scheduled: {
    stripe: "bg-slate-400 dark:bg-slate-500",
    bg: "bg-slate-50 dark:bg-slate-900/40",
    weekBg: "bg-slate-100 dark:bg-slate-800",
    badge: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    labelKey: "statusScheduled",
  },
  "checked-in": {
    stripe: "bg-amber-500 dark:bg-amber-400",
    bg: "bg-amber-50 dark:bg-amber-900/20",
    weekBg: "bg-amber-100 dark:bg-amber-950",
    badge: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
    labelKey: "statusCheckedIn",
  },
  "in-progress": {
    stripe: "bg-blue-500 dark:bg-blue-400",
    bg: "bg-blue-50 dark:bg-blue-900/20",
    weekBg: "bg-blue-100 dark:bg-blue-950",
    badge: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
    labelKey: "statusInProgress",
  },
  complete: {
    stripe: "bg-emerald-500 dark:bg-emerald-400",
    bg: "bg-emerald-50 dark:bg-emerald-900/20",
    weekBg: "bg-emerald-100 dark:bg-emerald-950",
    badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
    labelKey: "statusComplete",
  },
  "no-show": {
    stripe: "bg-red-400 dark:bg-red-500",
    bg: "bg-red-50/50 dark:bg-red-900/10",
    weekBg: "bg-red-100 dark:bg-red-950",
    badge: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
    labelKey: "statusNoShow",
  },
  cancelled: {
    stripe: "bg-gray-300 dark:bg-gray-600",
    bg: "bg-gray-50 dark:bg-gray-900/30",
    weekBg: "bg-gray-100 dark:bg-gray-900",
    badge: "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400",
    labelKey: "statusCancelled",
  },
  unknown: {
    stripe: "bg-slate-400 dark:bg-slate-500",
    bg: "bg-slate-50 dark:bg-slate-900/40",
    weekBg: "bg-slate-100 dark:bg-slate-800",
    badge: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    labelKey: "statusScheduled",
  },
};

// --- Revenue projection ---

export interface RevenueProjection {
  totalCars: number;
  expectedShows: number;
  projectedRevenue: number;
}

export function calculateRevenueProjection(
  carCount: number,
  showRate: number,
  avgRO: number
): RevenueProjection {
  const expectedShows = Math.round(carCount * showRate);
  const projectedRevenue = expectedShows * avgRO;
  return { totalCars: carCount, expectedShows, projectedRevenue };
}

export function formatCurrency(value: number): string {
  if (value >= 1000) {
    const k = value / 1000;
    return `$${k % 1 === 0 ? k.toFixed(0) : k.toFixed(1)}k`;
  }
  return `$${Math.round(value).toLocaleString()}`;
}

export function formatCurrencyFull(value: number): string {
  return `$${Math.round(value).toLocaleString()}`;
}

// --- Custom appointment colors ---

export function parseAppointmentColor(color: string | undefined): { stripe: string; bg: string } | null {
  if (!color || color === "#000000" || color === "transparent") return null;
  const hex = color.startsWith("#") ? color : `#${color}`;
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return null;
  return {
    stripe: hex,
    bg: `${hex}18`,
  };
}

// --- Helpers ---

export function getAppointmentDuration(appt: Appointment): number {
  return Math.max(
    differenceInMinutes(parseISO(appt.endDateTime), parseISO(appt.startDateTime)),
    15
  );
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function getVehicleLabel(vehicle?: { name: string; year?: string; make?: string; model?: string }): string {
  if (!vehicle) return "";
  if (vehicle.year && vehicle.make && vehicle.model) {
    return `${vehicle.year} ${vehicle.make} ${vehicle.model}`;
  }
  return vehicle.name;
}

export function getCustomerName(appt: Appointment): string {
  return appt.customer?.displayName || appt.customer?.fullName || appt.title || "";
}

export function groupAppointmentsByDay(
  appointments: Appointment[],
  days: Date[]
): Map<string, Appointment[]> {
  const map = new Map<string, Appointment[]>();
  for (const day of days) {
    map.set(format(day, "yyyy-MM-dd"), []);
  }
  for (const appt of appointments) {
    const key = format(parseISO(appt.startDateTime), "yyyy-MM-dd");
    map.get(key)?.push(appt);
  }
  return map;
}
