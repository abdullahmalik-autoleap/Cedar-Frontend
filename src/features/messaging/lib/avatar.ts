/**
 * Returns 1–2 letter initials for a full name.
 * - "Alex Customer" → "AC"
 * - "Madonna"       → "MA"
 * - ""              → "?"
 */
export function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0];
  if (parts.length === 1) {
    return first!.slice(0, 2).toUpperCase();
  }
  const last = parts[parts.length - 1];
  return ((first![0] ?? "") + (last![0] ?? "")).toUpperCase();
}

/**
 * Deterministic avatar color class picked from a small AutoLeap-friendly
 * palette. Saturated background with white initials for crisp legibility
 * at the small sizes avatars are typically rendered.
 *
 * `brand-neutral` keeps the teal entry locked to AutoLeap teal even when
 * an enterprise brand cascade (e.g. Big O red) is active — small avatar
 * dots reading as the brand-error red would be visually noisy.
 */
const AVATAR_COLORS = [
  "brand-neutral bg-teal-600 text-white dark:bg-teal-500 dark:text-white",
  "bg-amber-600 text-white dark:bg-amber-500 dark:text-white",
  "bg-blue-600 text-white dark:bg-blue-500 dark:text-white",
  "bg-slate-700 text-white dark:bg-slate-600 dark:text-white",
] as const;

export function getAvatarColor(key: string): string {
  return pickFromPalette(key, AVATAR_COLORS);
}

/**
 * Deterministic text color for an in-bubble sender label, picked from a
 * small AutoLeap-friendly palette readable on both light indigo bubbles
 * and dark navy surfaces.
 */
const SENDER_NAME_COLORS = [
  "text-teal-700 dark:text-teal-300",
  "text-amber-700 dark:text-amber-300",
  "text-blue-700 dark:text-blue-300",
  "text-indigo-700 dark:text-indigo-300",
  "text-rose-700 dark:text-rose-300",
] as const;

export function getSenderNameColor(key: string): string {
  return pickFromPalette(key, SENDER_NAME_COLORS);
}

function pickFromPalette<T extends string>(key: string, palette: readonly T[]): T {
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return palette[hash % palette.length]!;
}
