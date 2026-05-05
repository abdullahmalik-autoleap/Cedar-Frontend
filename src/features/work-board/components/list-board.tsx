"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DndContext,
  DragOverlay,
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
import { Check, ChevronDown, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/shared/components/ui/button";
import type { WorkboardEnhancedTag, WorkboardOrderCard } from "../types";

import { useMoveOrder } from "../hooks/use-move-order";
import type { WorkboardColumn, WorkboardFilters } from "../types";

import { ListStageGroup } from "./list-stage-group";

interface ListBoardProps {
  columns: WorkboardColumn[];
  searchTerm: string;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  filters?: WorkboardFilters;
  structureTags: WorkboardEnhancedTag[];
}

function matchesSearch(card: WorkboardOrderCard, term: string): boolean {
  if (!term) return true;
  const lower = term.toLowerCase();
  return (
    card.code.toLowerCase().includes(lower) ||
    card.title.toLowerCase().includes(lower) ||
    (card.customer?.displayName ?? "").toLowerCase().includes(lower) ||
    (card.vehicle?.name ?? "").toLowerCase().includes(lower) ||
    (card.searchTerm ?? "").toLowerCase().includes(lower)
  );
}

function findColumnIdForOrder(cols: WorkboardColumn[], orderId: string): string | undefined {
  for (const col of cols) {
    if (col.orders.some((o) => o.orderId === orderId)) {
      return col.config._id;
    }
  }
  return undefined;
}

function findColumnId(cols: WorkboardColumn[], id: string): string | undefined {
  return (
    findColumnIdForOrder(cols, id) ??
    (cols.some((column) => column.config._id === id) ? id : undefined)
  );
}

const multiContainerCollision: CollisionDetection = (args) => {
  const pointer = pointerWithin(args);
  if (pointer.length > 0) return pointer;
  return closestCenter(args);
};

export const ListBoard = ({
  columns,
  searchTerm,
  isLoading,
  isError,
  onRetry,
  filters,
  structureTags: _structureTags,
}: ListBoardProps) => {
  const t = useTranslations("workBoard");
  const moveOrder = useMoveOrder(filters);

  const [selectedOrderIds, setSelectedOrderIds] = useState<Set<string>>(new Set());
  const [collapsedStageIds, setCollapsedStageIds] = useState<Set<string>>(new Set());
  const [moveMenuOpen, setMoveMenuOpen] = useState(false);
  const moveMenuRef = useRef<HTMLDivElement>(null);

  const [activeCard, setActiveCard] = useState<WorkboardOrderCard | null>(null);
  const [dragColumns, setDragColumns] = useState<WorkboardColumn[] | null>(null);
  const originalColumnsRef = useRef<WorkboardColumn[]>(columns);

  const displayColumns = dragColumns ?? columns;

  const filteredColumns = useMemo(
    () =>
      displayColumns.map((column) => ({
        column,
        visibleOrderIds: column.orders
          .filter((order) => matchesSearch(order, searchTerm))
          .map((order) => order.orderId),
      })),
    [displayColumns, searchTerm]
  );

  const selectionCount = selectedOrderIds.size;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } })
  );

  useEffect(() => {
    if (!moveMenuOpen) return undefined;

    function handlePointerDown(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (!moveMenuRef.current?.contains(target)) {
        setMoveMenuOpen(false);
      }
    }

    window.addEventListener("mousedown", handlePointerDown);
    return () => window.removeEventListener("mousedown", handlePointerDown);
  }, [moveMenuOpen]);

  useEffect(() => {
    const availableIds = new Set(columns.flatMap((column) => column.orders.map((order) => order.orderId)));
    setSelectedOrderIds((prev) => {
      const next = new Set<string>();
      for (const id of prev) {
        if (availableIds.has(id)) next.add(id);
      }
      return next;
    });
  }, [columns]);

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const card = event.active.data.current?.card as WorkboardOrderCard | undefined;
      setActiveCard(card ?? null);
      originalColumnsRef.current = columns;
      setDragColumns(columns.map((column) => ({ ...column, orders: [...column.orders] })));
    },
    [columns]
  );

  const handleDragOver = useCallback((event: DragOverEvent) => {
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
  }, []);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      const snapshot = dragColumns;

      setActiveCard(null);
      setDragColumns(null);

      if (!over || !snapshot) return;

      const originalColumns = originalColumnsRef.current;
      const sourceColumnId = findColumnIdForOrder(originalColumns, active.id as string);
      const targetColumnId = findColumnId(snapshot, active.id as string);
      if (!sourceColumnId || !targetColumnId) return;

      const sourceColumn = originalColumns.find((column) => column.config._id === sourceColumnId);
      const targetColumn = snapshot.find((column) => column.config._id === targetColumnId);
      if (!sourceColumn || !targetColumn) return;

      const sourceIndex = sourceColumn.orders.findIndex((order) => order.orderId === active.id);
      let targetIndex: number;

      if (sourceColumnId === targetColumnId) {
        const overIndex = targetColumn.orders.findIndex((order) => order.orderId === over.id);
        targetIndex = overIndex >= 0 ? overIndex : targetColumn.orders.length;
        if (sourceIndex === targetIndex) return;
      } else {
        const activeIndexInTarget = targetColumn.orders.findIndex((order) => order.orderId === active.id);
        targetIndex = activeIndexInTarget >= 0 ? activeIndexInTarget : targetColumn.orders.length;
      }

      moveOrder.mutate({
        orderId: active.id as string,
        sourceColumnId,
        targetColumnId,
        sourceIndex,
        targetIndex,
      });
    },
    [dragColumns, moveOrder]
  );

  const handleDragCancel = useCallback(() => {
    setActiveCard(null);
    setDragColumns(null);
  }, []);

  function handleToggleCollapse(columnId: string) {
    setCollapsedStageIds((prev) => {
      const next = new Set(prev);
      if (next.has(columnId)) {
        next.delete(columnId);
      } else {
        next.add(columnId);
      }
      return next;
    });
  }

  function handleToggleSelected(orderId: string, checked: boolean) {
    setSelectedOrderIds((prev) => {
      const next = new Set(prev);
      if (checked) {
        next.add(orderId);
      } else {
        next.delete(orderId);
      }
      return next;
    });
  }

  function handleToggleSelectAllInStage(_columnId: string, orderIds: string[], checked: boolean) {
    setSelectedOrderIds((prev) => {
      const next = new Set(prev);
      for (const orderId of orderIds) {
        if (checked) {
          next.add(orderId);
        } else {
          next.delete(orderId);
        }
      }
      return next;
    });
  }

  function moveSelectedOrders(targetColumnId: string) {
    const activeColumns = dragColumns ?? columns;
    const selectedIds = [...selectedOrderIds];
    if (selectedIds.length === 0) return;

    const targetColumn = activeColumns.find((column) => column.config._id === targetColumnId);
    if (!targetColumn) return;

    let targetIndexOffset = 0;
    for (const orderId of selectedIds) {
      const sourceColumnId = findColumnIdForOrder(activeColumns, orderId);
      if (!sourceColumnId || sourceColumnId === targetColumnId) continue;

      const sourceColumn = activeColumns.find((column) => column.config._id === sourceColumnId);
      if (!sourceColumn) continue;

      const sourceIndex = sourceColumn.orders.findIndex((order) => order.orderId === orderId);
      if (sourceIndex < 0) continue;

      moveOrder.mutate({
        orderId,
        sourceColumnId,
        targetColumnId,
        sourceIndex,
        targetIndex: targetColumn.orders.length + targetIndexOffset,
      });
      targetIndexOffset += 1;
    }

    setSelectedOrderIds(new Set());
    setMoveMenuOpen(false);
  }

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
      <div className="space-y-3 pb-24">
        {filteredColumns.map(({ column, visibleOrderIds }) => (
          <ListStageGroup
            key={column.config._id}
            column={column}
            visibleOrderIds={visibleOrderIds}
            selectedOrderIds={selectedOrderIds}
            isCollapsed={collapsedStageIds.has(column.config._id)}
            onToggleCollapse={handleToggleCollapse}
            onToggleSelected={handleToggleSelected}
            onToggleSelectAllInStage={handleToggleSelectAllInStage}
          />
        ))}
      </div>

      {selectionCount > 0 ? (
        <div className="fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 shadow-lg dark:border-gray-700 dark:bg-gray-900">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {t("listSelected", { count: selectionCount })}
          </span>

          <div className="relative" ref={moveMenuRef}>
            <button
              type="button"
              className="inline-flex items-center gap-1 rounded-full bg-teal-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-teal-600 disabled:opacity-50 dark:bg-teal-600 dark:hover:bg-teal-500"
              onClick={() => setMoveMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={moveMenuOpen}
              disabled={moveOrder.isPending}
            >
              {t("listMoveButton")}
              <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>

            {moveMenuOpen ? (
              <div
                className="absolute bottom-full right-0 z-50 mb-2 w-56 rounded-xl border border-slate-200 bg-white py-1 shadow-xl dark:border-gray-700 dark:bg-gray-900"
                role="menu"
              >
                {columns.map((column) => (
                  <button
                    key={column.config._id}
                    type="button"
                    role="menuitem"
                    onClick={() => moveSelectedOrders(column.config._id)}
                    className="flex w-full items-center justify-between px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-gray-800"
                  >
                    {column.config.name}
                    <Check className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.5} />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <button
            type="button"
            className="rounded-full border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-gray-700 dark:text-slate-300 dark:hover:bg-gray-800"
            onClick={() => setSelectedOrderIds(new Set())}
          >
            {t("filterClearAll")}
          </button>
        </div>
      ) : null}

      <DragOverlay dropAnimation={null}>
        {activeCard ? (
          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-lg dark:border-gray-700 dark:bg-gray-900">
            <p className="font-mono font-semibold text-slate-900 dark:text-slate-100">{activeCard.code}</p>
            <p className="text-slate-600 dark:text-slate-300">{activeCard.customer?.displayName}</p>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};
