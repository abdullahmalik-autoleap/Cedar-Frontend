import type { AppointmentCreateInitResponse } from "../types";

export interface AppointmentCatalogColorRow {
  /** Mongo id when the row comes from company settings (required for update API). */
  id: string | undefined;
  label: string;
  value: string;
}

/** Normalizes user or API hex input to #RRGGBB uppercase. */
export function normalizeAppointmentColorHex(raw: string): string {
  const t = raw.trim();
  const withoutHash = t.startsWith("#") ? t.slice(1) : t;
  if (/^[0-9A-Fa-f]{3}$/.test(withoutHash)) {
    const a = withoutHash[0] ?? "0";
    const b = withoutHash[1] ?? "0";
    const c = withoutHash[2] ?? "0";
    return `#${a}${a}${b}${b}${c}${c}`.toUpperCase();
  }
  if (/^[0-9A-Fa-f]{6}$/.test(withoutHash)) {
    return `#${withoutHash.toUpperCase()}`;
  }
  return t.startsWith("#") ? `#${withoutHash.toUpperCase()}` : `#${withoutHash.toUpperCase()}`;
}

export function isValidAppointmentHex(normalized: string): boolean {
  return /^#[0-9A-F]{6}$/.test(normalized);
}

/** Prefers company settings order, then adds tag-only colors not already present by hex. */
export function buildAppointmentCatalogRows(
  init: AppointmentCreateInitResponse | undefined
): AppointmentCatalogColorRow[] {
  if (!init) return [];
  const settings = init.company?.appsettings?.appointmentColors ?? [];
  const tags = init.appointmentColorTags ?? [];
  const seen = new Set<string>();
  const rows: AppointmentCatalogColorRow[] = [];

  for (const c of settings) {
    if (!c || typeof c.value !== "string") {
      continue;
    }
    const key = c.value.trim().toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const id = typeof c._id === "string" && c._id.trim() !== "" ? c._id : undefined;
    rows.push({ id, label: c.label, value: c.value });
  }

  for (const c of tags) {
    if (!c || typeof c.value !== "string") {
      continue;
    }
    const key = c.value.trim().toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const id = typeof c._id === "string" && c._id.trim() !== "" ? c._id : undefined;
    rows.push({ id, label: c.label, value: c.value });
  }

  return rows;
}
