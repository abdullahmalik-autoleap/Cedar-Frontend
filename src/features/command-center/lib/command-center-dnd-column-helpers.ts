import { closestCenter, pointerWithin, type CollisionDetection } from "@dnd-kit/core";

import type { WorkboardOrderCard } from "../types";

import type { VehiclesInShopColumn } from "../types";

export function findColumnIdForOrder(
  columns: VehiclesInShopColumn[],
  orderId: string
): string | undefined {
  for (const column of columns) {
    if (column.orders.some((order) => order.orderId === orderId)) {
      return column.config._id;
    }
  }
  return undefined;
}

export function findColumnId(columns: VehiclesInShopColumn[], id: string): string | undefined {
  return (
    findColumnIdForOrder(columns, id) ??
    (columns.some((column) => column.config._id === id) ? id : undefined)
  );
}

export const multiContainerCollision: CollisionDetection = (args) => {
  const pointer = pointerWithin(args);
  if (pointer.length > 0) return pointer;
  return closestCenter(args);
};

export function findOrderInColumns(
  columns: VehiclesInShopColumn[],
  orderId: string
): WorkboardOrderCard | null {
  for (const column of columns) {
    const found = column.orders.find((o) => o.orderId === orderId);
    if (found) return found;
  }
  return null;
}
