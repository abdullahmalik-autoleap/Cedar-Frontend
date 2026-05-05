"use client";

import { useCallback, useRef, useState } from "react";
import {
  PointerSensor,
  TouchSensor,
  closestCenter,
  pointerWithin,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";

import type { VehiclesInShopColumn, WorkboardOrderCard } from "../types";

interface UseVehiclesDndOptions {
  columns: VehiclesInShopColumn[];
}

interface UseVehiclesDndResult {
  displayColumns: VehiclesInShopColumn[];
  activeCard: WorkboardOrderCard | null;
  sensors: ReturnType<typeof useSensors>;
  collisionDetection: CollisionDetection;
  onDragStart: (event: DragStartEvent) => void;
  onDragOver: (event: DragOverEvent) => void;
  onDragEnd: (event: DragEndEvent) => void;
  onDragCancel: () => void;
}

export const useVehiclesDnd = ({ columns }: UseVehiclesDndOptions): UseVehiclesDndResult => {
  const [activeCard, setActiveCard] = useState<WorkboardOrderCard | null>(null);
  const [dragColumns, setDragColumns] = useState<VehiclesInShopColumn[] | null>(null);
  const originalColumnsRef = useRef<VehiclesInShopColumn[]>(columns);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } })
  );

  const displayColumns = dragColumns ?? columns;

  const onDragStart = useCallback(
    (event: DragStartEvent) => {
      const card = readCardFromEvent(event.active.data.current);
      setActiveCard(card);
      originalColumnsRef.current = columns;
      setDragColumns(cloneColumns(columns));
    },
    [columns]
  );

  const onDragOver = useCallback((event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = toIdString(active.id);
    const overId = toIdString(over.id);
    if (!activeId || !overId) return;

    setDragColumns((prev) => {
      if (!prev) return prev;

      const activeColId = findColumnIdForOrder(prev, activeId);
      const overColId = findColumnId(prev, overId);
      if (!activeColId || !overColId || activeColId === overColId) return prev;

      const sourceColumn = prev.find((column) => column.config._id === activeColId);
      const targetColumn = prev.find((column) => column.config._id === overColId);
      if (!sourceColumn || !targetColumn) return prev;

      const card = sourceColumn.orders.find((order) => order.orderId === activeId);
      if (!card) return prev;

      const overIndex = targetColumn.orders.findIndex((order) => order.orderId === overId);
      const insertAt = overIndex >= 0 ? overIndex : targetColumn.orders.length;

      return prev.map((column) => {
        if (column.config._id === activeColId) {
          return {
            ...column,
            orders: column.orders.filter((order) => order.orderId !== activeId),
          };
        }
        if (column.config._id === overColId) {
          const filteredOrders = column.orders.filter((order) => order.orderId !== activeId);
          const nextOrders = [...filteredOrders];
          nextOrders.splice(insertAt, 0, card);
          return { ...column, orders: nextOrders };
        }
        return column;
      });
    });
  }, []);

  const onDragEnd = useCallback(
    (_event: DragEndEvent) => {
      setActiveCard(null);
      setDragColumns(null);
      // No-op: move order API call stripped
    },
    []
  );

  const onDragCancel = useCallback(() => {
    setActiveCard(null);
    setDragColumns(null);
  }, []);

  return {
    displayColumns,
    activeCard,
    sensors,
    collisionDetection: multiContainerCollision,
    onDragStart,
    onDragOver,
    onDragEnd,
    onDragCancel,
  };
};

// ── Internal helpers ─────────────────────────────────
const multiContainerCollision: CollisionDetection = (args) => {
  const pointer = pointerWithin(args);
  return pointer.length > 0 ? pointer : closestCenter(args);
};

const cloneColumns = (columns: VehiclesInShopColumn[]): VehiclesInShopColumn[] =>
  columns.map((column) => ({ ...column, orders: [...column.orders] }));

const toIdString = (id: unknown): string | null => (typeof id === "string" ? id : null);

const readCardFromEvent = (data: unknown): WorkboardOrderCard | null => {
  if (!data || typeof data !== "object") return null;
  const card = (data as { card?: unknown }).card;
  return card && typeof card === "object" ? (card as WorkboardOrderCard) : null;
};

const findColumnIdForOrder = (
  columns: VehiclesInShopColumn[],
  orderId: string
): string | undefined => {
  for (const column of columns) {
    if (column.orders.some((order) => order.orderId === orderId)) {
      return column.config._id;
    }
  }
  return undefined;
};

const findColumnId = (columns: VehiclesInShopColumn[], id: string): string | undefined =>
  findColumnIdForOrder(columns, id) ??
  (columns.some((column) => column.config._id === id) ? id : undefined);
