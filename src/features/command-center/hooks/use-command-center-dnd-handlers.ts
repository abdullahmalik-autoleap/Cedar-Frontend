"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import {
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";

import type { CommandCenterDragKind, TeamRosterEntry, VehiclesInShopColumn, WorkboardOrderCard } from "../types";

import { useVehiclesInShop } from "./use-vehicles-in-shop";
import {
  findColumnId,
  findColumnIdForOrder,
  findOrderInColumns,
} from "../lib/command-center-dnd-column-helpers";
import { isCommandCenterTechDragId, resolveOrderIdFromTechDropOver } from "../lib/command-center-dnd-ids";

export function useCommandCenterDndHandlers() {
  const tTeam = useTranslations("commandCenter.team");
  const vehicles = useVehiclesInShop();
  const [dragColumns, setDragColumns] = useState<VehiclesInShopColumn[] | null>(null);
  const [activeVehicleCard, setActiveVehicleCard] = useState<WorkboardOrderCard | null>(null);
  const [draggingKind, setDraggingKind] = useState<CommandCenterDragKind>(null);
  const [activeTechInitials, setActiveTechInitials] = useState<string | null>(null);
  const [pendingAssign, setPendingAssign] = useState<{
    tech: TeamRosterEntry;
    order: WorkboardOrderCard;
    nonce: number;
  } | null>(null);
  const [techHoverOrderId, setTechHoverOrderId] = useState<string | null>(null);

  const originalColumnsRef = useRef<VehiclesInShopColumn[]>(vehicles.data.columns);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } })
  );

  const displayColumns = dragColumns ?? vehicles.data.columns;

  const contextValue = useMemo(
    () => ({
      displayColumns,
      activeVehicleCard,
      activeTechInitials,
      draggingKind,
      techHoverOrderId,
    }),
    [displayColumns, activeVehicleCard, activeTechInitials, draggingKind, techHoverOrderId]
  );

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const kind = event.active.data.current?.type as CommandCenterDragKind | undefined;
      if (kind === "tech") {
        const tech = event.active.data.current?.tech as TeamRosterEntry | undefined;
        setDraggingKind("tech");
        setActiveVehicleCard(null);
        setActiveTechInitials(tech?.initials ?? null);
        setDragColumns(null);
        setTechHoverOrderId(null);
        return;
      }

      const card = event.active.data.current?.card as WorkboardOrderCard | undefined;
      setDraggingKind("vehicleRow");
      setActiveTechInitials(null);
      setActiveVehicleCard(card ?? null);
      originalColumnsRef.current = vehicles.data.columns;
      setDragColumns(vehicles.data.columns.map((column) => ({ ...column, orders: [...column.orders] })));
    },
    [vehicles.data.columns]
  );

  const handleDragOver = useCallback(
    (event: DragOverEvent) => {
      const kind = event.active.data.current?.type as CommandCenterDragKind | undefined;
      const columnsForHit = dragColumns ?? vehicles.data.columns;

      if (kind === "tech") {
        setTechHoverOrderId(resolveOrderIdFromTechDropOver(event.over, columnsForHit));
        return;
      }

      setTechHoverOrderId(null);

      const { active, over } = event;
      if (!over) return;

      setDragColumns((prev) => {
        if (!prev) return prev;

        const activeColId = findColumnIdForOrder(prev, active.id as string);
        const overColId = findColumnId(prev, over.id as string);
        if (!activeColId || !overColId || activeColId === overColId) return prev;

        const sourceColumn = prev.find((column) => column.config._id === activeColId);
        const targetColumn = prev.find((column) => column.config._id === overColId);
        if (!sourceColumn || !targetColumn) return prev;

        const card = sourceColumn.orders.find((order) => order.orderId === active.id);
        if (!card) return prev;

        const overIndex = targetColumn.orders.findIndex((order) => order.orderId === over.id);
        const insertAt = overIndex >= 0 ? overIndex : targetColumn.orders.length;

        return prev.map((column) => {
          if (column.config._id === activeColId) {
            return {
              ...column,
              orders: column.orders.filter((order) => order.orderId !== active.id),
            };
          }

          if (column.config._id === overColId) {
            const filteredOrders = column.orders.filter((order) => order.orderId !== (active.id as string));
            const nextOrders = [...filteredOrders];
            nextOrders.splice(insertAt, 0, card);
            return { ...column, orders: nextOrders };
          }

          return column;
        });
      });
    },
    [dragColumns, vehicles.data.columns]
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      const activeIdStr = String(active.id);
      const isTech = isCommandCenterTechDragId(activeIdStr) || active.data.current?.type === "tech";

      if (isTech) {
        setDraggingKind(null);
        setActiveTechInitials(null);
        setDragColumns(null);
        setTechHoverOrderId(null);
        const tech = active.data.current?.tech as TeamRosterEntry | undefined;
        const columnsSnapshot = dragColumns ?? vehicles.data.columns;
        const orderId = resolveOrderIdFromTechDropOver(over, columnsSnapshot);
        const order = orderId ? findOrderInColumns(columnsSnapshot, orderId) : null;
        if (tech && order) {
          setPendingAssign({ tech, order, nonce: Date.now() });
        }
        return;
      }

      setActiveVehicleCard(null);
      setDraggingKind(null);
      setDragColumns(null);
      // No-op: move order API call stripped
    },
    [dragColumns, vehicles.data.columns]
  );

  const handleDragCancel = useCallback(() => {
    setActiveVehicleCard(null);
    setDraggingKind(null);
    setActiveTechInitials(null);
    setDragColumns(null);
    setTechHoverOrderId(null);
  }, []);

  return {
    activeTechInitials,
    activeVehicleCard,
    contextValue,
    draggingKind,
    handleDragCancel,
    handleDragEnd,
    handleDragOver,
    handleDragStart,
    pendingAssign,
    sensors,
    setPendingAssign,
    techDragLabel: tTeam("dragOverlayLabel"),
  };
}
