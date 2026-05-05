/**
 * Shared drag-id helpers for the NAPA rail.
 *
 * The rail card emits a dnd-kit `useDraggable` id with this prefix so the
 * repair-order drag handler can discriminate NAPA drops from PartsTech or
 * catalog-suggestion drops and route them through the NAPA assign path.
 */

import type { NapaRoPart } from "../types";

export const NAPA_PART_DRAG_PREFIX = "napa-part:";

export function buildNapaPartDragId(key: string): string {
  return `${NAPA_PART_DRAG_PREFIX}${key}`;
}

export function parseNapaPartDragId(id: string): string | null {
  if (!id.startsWith(NAPA_PART_DRAG_PREFIX)) return null;
  const key = id.slice(NAPA_PART_DRAG_PREFIX.length);
  return key.length > 0 ? key : null;
}

function isNapaRoPart(value: unknown): value is NapaRoPart {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.key === "string" &&
    typeof candidate.partNumber === "string" &&
    typeof candidate.title === "string" &&
    typeof candidate.quantity === "number"
  );
}

/**
 * Narrow dnd-kit's `event.active.data.current` (typed as `Record<string, unknown>`)
 * into a `NapaRoPart`. Returns null if the drag payload wasn't attached by
 * `<NapaPartCard />` — keeps the screen handler free of `as` casts.
 */
export function getNapaPartFromDragData(data: unknown): NapaRoPart | null {
  if (typeof data !== "object" || data === null) return null;
  const part = (data as Record<string, unknown>).part;
  return isNapaRoPart(part) ? part : null;
}
