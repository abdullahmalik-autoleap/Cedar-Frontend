import type {
  Appointment,
  AppointmentRequest,
  AppointmentRequestGroup,
  AppointmentTech,
  CalendarState,
} from "../types";

const DEBUG_STORAGE_KEY = "debugCalendarScope";

/** Enable in development via `localStorage.debugCalendarScope = "1"`. */
export function isCalendarScopeDebugEnabled(): boolean {
  if (process.env.NODE_ENV !== "development") return false;
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(DEBUG_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function logCalendarScopeDebug(payload: Record<string, unknown>): void {
  if (!isCalendarScopeDebugEnabled()) return;
  console.info("[calendar-scope]", payload);
}

export function normalizeShopId(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function shopIdsEqual(a: unknown, selectedShopId: string): boolean {
  const left = normalizeShopId(a);
  const right = normalizeShopId(selectedShopId);
  if (!left || !right) return false;
  return left === right;
}

/**
 * Best-effort shop id from API rows (appointments, requests). Some payloads omit `shopId`
 * when the list was already scoped by `shopid` header — treat missing as "unknown" and keep the row.
 */
export function resolveEntityShopId(entity: unknown): string | null {
  if (!entity || typeof entity !== "object") return null;
  const o = entity as Record<string, unknown>;
  const top = normalizeShopId(o.shopId);
  if (top) return top;
  const shop = o.shop;
  if (shop && typeof shop === "object" && shop !== null) {
    const nested = normalizeShopId((shop as Record<string, unknown>)._id);
    if (nested) return nested;
  }
  return null;
}

/** When shop cannot be resolved on the row, keep it (server already scoped by headers). */
export function recordBelongsToSelectedShop(
  entity: unknown,
  selectedShopId: string
): boolean {
  const resolved = resolveEntityShopId(entity);
  if (resolved === null) return true;
  return shopIdsEqual(resolved, selectedShopId);
}

/** Ids assigned to an appointment for lane matching (`techId` and optional `_id` per entry). */
export function appointmentAssignedTechIds(appt: Appointment): string[] {
  const out: string[] = [];
  for (const t of appt.techs ?? []) {
    const row = t as AppointmentTech & { _id?: unknown };
    const id = normalizeShopId(row.techId);
    if (id) out.push(id);
    const oid = normalizeShopId(row._id);
    if (oid) out.push(oid);
  }
  return out;
}

export function appointmentVisibleForTechSelection(
  appt: Appointment,
  selectedTechs: Set<string>
): boolean {
  if (!appt.techs || appt.techs.length === 0) {
    return selectedTechs.has("unassigned-techs");
  }
  const ids = appointmentAssignedTechIds(appt);
  return ids.some((id) => selectedTechs.has(id));
}

export interface TechScopeOptions {
  /**
   * When true, technician rows with no usable shop metadata are excluded.
   * Use true for multi-location calendars; false when only one shop exists (tech payload often omits shop fields).
   */
  strictUnknownShopMetadata: boolean;
}

/**
 * Whether this technician row should appear for the selected shop lane list.
 */
export function techMatchesShop(
  tech: CalendarState["techs"][number],
  selectedShopId: string,
  options: TechScopeOptions
): boolean {
  const strict = options.strictUnknownShopMetadata;

  if (
    shopIdsEqual((tech as { currentShopId?: unknown }).currentShopId, selectedShopId) ||
    shopIdsEqual((tech as { shopId?: unknown }).shopId, selectedShopId)
  ) {
    return true;
  }

  const shopAccesses = (tech as { shopAccesses?: unknown }).shopAccesses;
  if (!Array.isArray(shopAccesses)) {
    return !strict;
  }
  if (shopAccesses.length === 0) {
    return !strict;
  }

  return shopAccesses.some((entry) => {
    if (shopIdsEqual(entry, selectedShopId)) return true;
    if (!entry || typeof entry !== "object") return false;
    const candidate = entry as { shopId?: unknown; _id?: unknown; id?: unknown };
    return (
      shopIdsEqual(candidate.shopId, selectedShopId) ||
      shopIdsEqual(candidate._id, selectedShopId) ||
      shopIdsEqual(candidate.id, selectedShopId)
    );
  });
}

function buildFilteredCalendarState(
  state: CalendarState,
  selectedShopId: string,
  strictUnknownShopMetadata: boolean
): CalendarState {
  const scopedTechs = state.techs.filter((tech) =>
    techMatchesShop(tech, selectedShopId, { strictUnknownShopMetadata })
  );
  const scopedTechIds = new Set(scopedTechs.map((t) => t._id));
  const scopedFilters = state.data.filters.tech.filter((filter) =>
    scopedTechIds.has(filter.techId)
  );

  return {
    ...state,
    techs: scopedTechs,
    data: {
      ...state.data,
      filters: {
        ...state.data.filters,
        tech: scopedFilters,
      },
    },
  };
}

export function filterStateByShop(
  state: CalendarState,
  selectedShopId: string,
  techOptions: TechScopeOptions
): CalendarState {
  const result = buildFilteredCalendarState(
    state,
    selectedShopId,
    techOptions.strictUnknownShopMetadata
  );
  if (
    techOptions.strictUnknownShopMetadata &&
    result.techs.length === 0 &&
    state.techs.length > 0
  ) {
    return buildFilteredCalendarState(state, selectedShopId, false);
  }
  return result;
}

export function filterAppointmentsByShop(
  appointments: Appointment[],
  selectedShopId: string
): Appointment[] {
  return appointments.filter((appt) =>
    recordBelongsToSelectedShop(appt, selectedShopId)
  );
}

export function filterRequestGroupsByShop(
  groups: AppointmentRequestGroup[],
  selectedShopId: string
): AppointmentRequestGroup[] {
  return groups
    .map((group) => ({
      ...group,
      records: group.records.filter((record: AppointmentRequest) =>
        recordBelongsToSelectedShop(record, selectedShopId)
      ),
    }))
    .filter((group) => group.records.length > 0);
}

export function countAppointmentsNotMatchingShop(
  appointments: Appointment[],
  selectedShopId: string
): number {
  return appointments.filter(
    (a) => !recordBelongsToSelectedShop(a, selectedShopId)
  ).length;
}
