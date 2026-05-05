"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { AlertTriangle, Flag } from "lucide-react";
import { useTranslations } from "next-intl";

import type { WorkboardColumn, WorkboardEnhancedTag, WorkboardFilters, WorkboardOrderCard } from "../types";

import { KanbanCard } from "./kanban-card";

interface KanbanColumnProps {
  column: WorkboardColumn;
  searchTerm: string;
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

export const KanbanColumn = ({ column, searchTerm, filters, structureTags }: KanbanColumnProps) => {
  const t = useTranslations("workBoard");
  const { setNodeRef, isOver } = useDroppable({ id: column.config._id });

  const filteredOrders = searchTerm
    ? column.orders.filter((o) => matchesSearch(o, searchTerm))
    : column.orders;

  const orderIds = filteredOrders.map((o) => o.orderId);

  return (
    <div className="flex h-full w-64 shrink-0 flex-col">
      {/* Column header */}
      <div className="mb-2 flex items-center gap-2 px-1">
        <h3 className="truncate text-sm font-semibold text-gray-800 dark:text-gray-200">
          {column.config.name}
        </h3>

        <span className="rounded-full bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-gray-600 dark:bg-gray-700 dark:text-gray-300">
          {column.totalCount}
        </span>

        {column.techFlagCount > 0 && (
          <span
            className="flex items-center gap-0.5 text-[10px] text-amber-600 dark:text-amber-400"
            title={t("techFlags", { count: column.techFlagCount })}
          >
            <AlertTriangle className="h-3 w-3" strokeWidth={1.5} />
            {column.techFlagCount}
          </span>
        )}

        {column.officeFlagCount > 0 && (
          <span
            className="flex items-center gap-0.5 text-[10px] text-red-600 dark:text-red-400"
            title={t("officeFlags", { count: column.officeFlagCount })}
          >
            <Flag className="h-3 w-3" strokeWidth={1.5} />
            {column.officeFlagCount}
          </span>
        )}
      </div>

      {/* Droppable card list */}
      <div
        ref={setNodeRef}
        className={`flex flex-1 flex-col gap-2 overflow-y-auto rounded-lg p-1.5 transition-colors ${
          isOver
            ? "bg-teal-50 ring-2 ring-teal-400/50 dark:bg-teal-900/20 dark:ring-teal-600/40"
            : "bg-slate-50 dark:bg-gray-950"
        }`}
      >
        <SortableContext items={orderIds} strategy={verticalListSortingStrategy}>
          {filteredOrders.map((order) => (
            <KanbanCard
              key={order.orderId}
              card={order}
              filters={filters}
              structureTags={structureTags}
            />
          ))}
        </SortableContext>

        {filteredOrders.length === 0 && (
          <p className="py-6 text-center text-xs text-gray-400 dark:text-gray-500">
            {searchTerm ? t("noSearchResults") : t("emptyColumn")}
          </p>
        )}
      </div>
    </div>
  );
};
