import type { TechNotification } from "../types";

// ── Parsed notification structure ─────────────────────

export interface ParsedNotification {
  headline: string;
  vehicle: string | null;
  context: string | null;
  relativeTime: string;
  roCode: string | null;
}

// ── Text parsing ──────────────────────────────────────

const ASSIGNED_RE =
  /^Service\s+(.+?)\s+for\s+(.+?)\s+was assigned to you$/i;
const UNASSIGNED_RE =
  /^You were unassigned from Service\s+(.+?)\s+of Order #:\s*(\d+)$/i;
const STATUS_RE =
  /^(.+?)\s+for RO#\s*(\d+)\s+by\s+(.+?)\s+on\s+/i;

function parseAssigned(
  text: string
): { service: string; vehicle: string } | null {
  const m = ASSIGNED_RE.exec(text);
  if (!m) return null;
  const service = m[1]?.trim();
  const vehicle = m[2]?.trim();
  if (!service || !vehicle) return null;
  return { service, vehicle };
}

function parseUnassigned(
  text: string
): { service: string; roCode: string } | null {
  const m = UNASSIGNED_RE.exec(text);
  if (!m) return null;
  const service = m[1]?.trim();
  const roCode = m[2]?.trim();
  if (!service || !roCode) return null;
  return { service, roCode };
}

function parseStatusUpdate(
  text: string
): { service: string; roCode: string } | null {
  const m = STATUS_RE.exec(text);
  if (!m) return null;
  const service = m[1]?.trim();
  const roCode = m[2]?.trim();
  if (!service || !roCode) return null;
  return { service, roCode };
}

// ── Relative time ─────────────────────────────────────

export function formatRelativeTime(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;
  if (diffMs < 0) return "just now";

  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days === 1) return "yesterday";
  if (days < 7) return `${days}d ago`;

  return new Date(dateStr).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

// ── Main parser ───────────────────────────────────────

export function parseNotificationCopy(
  notif: TechNotification,
  locale?: string
): ParsedNotification {
  const useFR = locale?.toLowerCase().startsWith("fr");
  const text = (useFR ? notif.textFR : notif.text) ?? notif.text ?? "";
  const action = notif.entityAction;
  const actionBy = notif.actionBy;

  let headline = notif.title ?? text;
  let vehicle: string | null = null;
  let context: string | null = actionBy ? `by ${actionBy}` : null;
  let roCode: string | null = null;

  if (action === "assigned") {
    const parsed = parseAssigned(text);
    if (parsed) {
      headline = parsed.service;
      vehicle = parsed.vehicle;
      context = actionBy ? `Assigned by ${actionBy}` : "Assigned to you";
    }
  } else if (action === "unassigned") {
    const parsed = parseUnassigned(text);
    if (parsed) {
      headline = `Removed: ${parsed.service}`;
      roCode = parsed.roCode;
      context = actionBy ? `Removed by ${actionBy}` : "Removed from you";
    }
  } else if (action === "updated") {
    const heading = notif.heading ?? notif.title ?? "";
    const parsed = parseStatusUpdate(text);
    if (parsed) {
      headline = heading ? `${heading}: ${parsed.service}` : parsed.service;
      roCode = parsed.roCode;
      context = actionBy ? `by ${actionBy}` : null;
    } else if (heading) {
      headline = heading;
    }
  }

  return {
    headline,
    vehicle,
    context,
    relativeTime: formatRelativeTime(notif.createdAt),
    roCode,
  };
}

// ── Filter helpers ────────────────────────────────────

export type NotificationFilter = "all" | "assigned" | "unassigned" | "updated";

export function filterNotifications(
  notifications: TechNotification[],
  filter: NotificationFilter
): TechNotification[] {
  if (filter === "all") return notifications;
  return notifications.filter((n) => n.entityAction === filter);
}
