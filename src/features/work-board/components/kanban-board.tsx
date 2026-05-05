"use client";

import { useState, useCallback, useRef } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  pointerWithin,
  closestCenter,
  type CollisionDetection,
} from "@dnd-kit/core";
import type { DragStartEvent, DragEndEvent, DragOverEvent } from "@dnd-kit/core";
import { useTranslations } from "next-intl";
import { RefreshCw } from "lucide-react";

import { Button } from "@/shared/components/ui/button";

import type { WorkboardEnhancedTag, WorkboardOrderCard } from "../types";

import type { WorkboardColumn as WorkboardColumnType, WorkboardFilters } from "../types";
import { useMoveOrder } from "../hooks/use-move-order";

import { KanbanCard } from "./kanban-card";
import { KanbanColumn } from "./kanban-column";

// ── Types ────────────────────────────────────────────
interface KanbanBoardProps {
  columns: WorkboardColumnType[];
  searchTerm: string;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  filters?: WorkboardFilters;
  structureTags: WorkboardEnhancedTag[];
}

// ── Helpers ──────────────────────────────────────────
function findColumnIdForOrder(
  cols: WorkboardColumnType[],
  orderId: string
): string | undefined {
  for (const col of cols) {
    if (col.orders.some((o) => o.orderId === orderId)) {
      return col.config._id;
    }
  }
  return undefined;
}

function findColumnId(
  cols: WorkboardColumnType[],
  id: string
): string | undefined {
  return (
    findColumnIdForOrder(cols, id) ??
    (cols.some((c) => c.config._id === id) ? id : undefined)
  );
}

const multiContainerCollision: CollisionDetection = (args) => {
  const pw = pointerWithin(args);
  if (pw.length > 0) return pw;
  return closestCenter(args);
};

// ── Component ────────────────────────────────────────
export const KanbanBoard = ({
  columns,
  searchTerm,
  isLoading,
  isError,
  onRetry,
  filters,
  structureTags,
}: KanbanBoardProps) => {
  const t = useTranslations("workBoard");
  const moveOrder = useMoveOrder(filters);

  const [activeCard, setActiveCard] = useState<WorkboardOrderCard | null>(null);
  const [dragColumns, setDragColumns] = useState<WorkboardColumnType[] | null>(null);
  const originalColumnsRef = useRef<WorkboardColumnType[]>(columns);

  const displayColumns = dragColumns ?? columns;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } })
  );

  // ── Drag start: snapshot columns, set active card ──
  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const card = event.active.data.current?.card as WorkboardOrderCard | undefined;
      setActiveCard(card ?? null);
      originalColumnsRef.current = columns;
      setDragColumns(columns.map((c) => ({ ...c, orders: [...c.orders] })));
    },
    [columns]
  );

  // ── Drag over: move card between columns in snapshot ──
  const handleDragOver = useCallback(
    (event: DragOverEvent) => {
      const { active, over } = event;
      if (!over) return;

      setDragColumns((prev) => {
        if (!prev) return prev;

        const activeColId = findColumnIdForOrder(prev, active.id as string);
        const overColId = findColumnId(prev, over.id as string);

        if (!activeColId || !overColId || activeColId === overColId) return prev;

        const sourceCol = prev.find((c) => c.config._id === activeColId);
        const targetCol = prev.find((c) => c.config._id === overColId);
        if (!sourceCol || !targetCol) return prev;

        const card = sourceCol.orders.find((o) => o.orderId === active.id);
        if (!card) return prev;

        const overIndex = targetCol.orders.findIndex((o) => o.orderId === over.id);
        const insertAt = overIndex >= 0 ? overIndex : targetCol.orders.length;

        return prev.map((col) => {
          if (col.config._id === activeColId) {
            return {
              ...col,
              orders: col.orders.filter((o) => o.orderId !== active.id),
            };
          }
          if (col.config._id === overColId) {
            const filtered = col.orders.filter((o) => o.orderId !== (active.id as string));
            const newOrders = [...filtered];
            newOrders.splice(insertAt, 0, card);
            return { ...col, orders: newOrders };
          }
          return col;
        });
      });
    },
    []
  );

  // ── Drag end: resolve final positions, call mutation ──
  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      const snapshot = dragColumns;

      setActiveCard(null);
      setDragColumns(null);

      if (!over || !snapshot) return;

      const origColumns = originalColumnsRef.current;
      const sourceColumnId = findColumnIdForOrder(origColumns, active.id as string);
      const targetColumnId = findColumnId(snapshot, active.id as string);

      if (!sourceColumnId || !targetColumnId) return;

      const sourceCol = origColumns.find((c) => c.config._id === sourceColumnId);
      const targetColSnapshot = snapshot.find((c) => c.config._id === targetColumnId);
      if (!sourceCol || !targetColSnapshot) return;

      const sourceIndex = sourceCol.orders.findIndex((o) => o.orderId === active.id);

      let finalTargetIndex: number;
      if (sourceColumnId === targetColumnId) {
        const overIndex = targetColSnapshot.orders.findIndex((o) => o.orderId === over.id);
        finalTargetIndex = overIndex >= 0 ? overIndex : targetColSnapshot.orders.length;
        if (sourceIndex === finalTargetIndex) return;
      } else {
        const targetIndex = targetColSnapshot.orders.findIndex((o) => o.orderId === active.id);
        finalTargetIndex = targetIndex >= 0 ? targetIndex : targetColSnapshot.orders.length;
      }

      moveOrder.mutate({
        orderId: active.id as string,
        sourceColumnId,
        targetColumnId,
        sourceIndex,
        targetIndex: finalTargetIndex,
      });
    },
    [dragColumns, moveOrder]
  );

  // ── Drag cancel: discard snapshot ──
  const handleDragCancel = useCallback(() => {
    setActiveCard(null);
    setDragColumns(null);
  }, []);

  // ── Loading / error states ──
  if (isLoading || (columns.length === 0 && !isError)) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
          <RefreshCw className="h-4 w-4 animate-spin" strokeWidth={1.5} />
          {t("loading")}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex h-96 flex-col items-center justify-center gap-3">
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("loadError")}</p>
        <Button type="button" variant="primary" size="sm" onClick={onRetry}>
          {t("retryLoad")}
        </Button>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={multiContainerCollision}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="flex gap-3 overflow-x-auto pb-4">
        {displayColumns.map((column) => (
          <KanbanColumn
            key={column.config._id}
            column={column}
            searchTerm={searchTerm}
            filters={filters}
            structureTags={structureTags}
          />
        ))}
      </div>

      <DragOverlay dropAnimation={null}>
        {activeCard ? (
          <div className="w-64 rotate-2 scale-105">
            <KanbanCard card={activeCard} filters={filters} structureTags={structureTags} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};
