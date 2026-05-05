export function buildDragItemId(concernId: string, lineItemId: string): string {
  return `item:${concernId}:${lineItemId}`;
}

export function buildDropRowId(concernId: string, lineItemId: string): string {
  return `row:${concernId}:${lineItemId}`;
}

export type DropRowPosition = "before" | "after";

export function buildDropRowEdgeId(
  concernId: string,
  lineItemId: string,
  position: DropRowPosition
): string {
  return `row:${concernId}:${lineItemId}:${position}`;
}

export function buildDropContainerId(
  concernId: string,
  parentServiceId: string | null
): string {
  if (parentServiceId) {
    return `container:${concernId}:service:${parentServiceId}`;
  }
  return `container:${concernId}:root`;
}

export interface ParsedDragItemId {
  concernId: string;
  lineItemId: string;
}

export interface ParsedDropRowId {
  concernId: string;
  lineItemId: string;
  /** Optional insertion side relative to the hovered row. Absent on legacy whole-row drops. */
  position?: DropRowPosition;
}

export interface ParsedDropContainerId {
  concernId: string;
  parentServiceId: string | null;
}

export function parseDragItemId(id: string): ParsedDragItemId | null {
  const parts = id.split(":");
  if (parts.length !== 3 || parts[0] !== "item") return null;
  const [, concernId, lineItemId] = parts;
  if (!concernId || !lineItemId) return null;
  return { concernId, lineItemId };
}

export function parseDropRowId(id: string): ParsedDropRowId | null {
  const parts = id.split(":");
  if (parts[0] !== "row") return null;
  if (parts.length === 3) {
    const [, concernId, lineItemId] = parts;
    if (!concernId || !lineItemId) return null;
    return { concernId, lineItemId };
  }
  if (parts.length === 4) {
    const [, concernId, lineItemId, position] = parts;
    if (!concernId || !lineItemId) return null;
    if (position !== "before" && position !== "after") return null;
    return { concernId, lineItemId, position };
  }
  return null;
}

export function parseDropContainerId(id: string): ParsedDropContainerId | null {
  const parts = id.split(":");
  if (parts.length < 3 || parts[0] !== "container") return null;
  const concernId = parts[1];
  if (!concernId) return null;

  if (parts[2] === "root") {
    return { concernId, parentServiceId: null };
  }

  if (parts.length === 4 && parts[2] === "service" && parts[3]) {
    return { concernId, parentServiceId: parts[3] };
  }

  return null;
}
