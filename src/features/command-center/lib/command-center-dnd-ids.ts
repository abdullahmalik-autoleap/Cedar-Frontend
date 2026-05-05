import type { Over } from "@dnd-kit/core";

import type { VehiclesInShopColumn } from "../types";

const TECH_DROP_PREFIX = "cc-tech-drop-";
const TECH_DRAG_PREFIX = "cc-tech-";

export function commandCenterTechDragId(techId: string): string {
  return `${TECH_DRAG_PREFIX}${techId}`;
}

export function commandCenterTechDropId(orderId: string): string {
  return `${TECH_DROP_PREFIX}${orderId}`;
}

export function parseCommandCenterTechDropOrderId(overId: string): string | null {
  if (!overId.startsWith(TECH_DROP_PREFIX)) return null;
  return overId.slice(TECH_DROP_PREFIX.length);
}

export function isCommandCenterTechDragId(activeId: string): boolean {
  return activeId.startsWith(TECH_DRAG_PREFIX);
}

function columnsContainOrderId(columns: VehiclesInShopColumn[], orderId: string): boolean {
  return columns.some((column) => column.orders.some((o) => o.orderId === orderId));
}

/**
 * Sortable vehicle rows register `over.id` as `orderId`; the separate tech droppable uses
 * `cc-tech-drop-{orderId}`. Collision detection may return either — normalize to `orderId`.
 */
export function resolveOrderIdFromTechDropOver(
  over: Over | null,
  columns: VehiclesInShopColumn[]
): string | null {
  if (!over) return null;
  const id = String(over.id);

  const fromPrefix = parseCommandCenterTechDropOrderId(id);
  if (fromPrefix && columnsContainOrderId(columns, fromPrefix)) {
    return fromPrefix;
  }

  const data = over.data.current as { type?: string; orderId?: string } | undefined;
  if (
    data?.type === "techDropTarget" &&
    typeof data.orderId === "string" &&
    columnsContainOrderId(columns, data.orderId)
  ) {
    return data.orderId;
  }

  if (columnsContainOrderId(columns, id)) {
    return id;
  }

  return null;
}
