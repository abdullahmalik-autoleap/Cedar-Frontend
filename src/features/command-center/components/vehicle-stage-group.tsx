"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";

import type { VehiclesInShopColumn } from "../types";

import { VehicleRow } from "./vehicle-row";

interface VehicleStageGroupProps {
  column: VehiclesInShopColumn;
  isCollapsed: boolean;
  onToggleCollapse: (columnId: string) => void;
}

export const VehicleStageGroup = ({ column, isCollapsed, onToggleCollapse }: VehicleStageGroupProps) => {
  const t = useTranslations("commandCenter");
  const { setNodeRef, isOver } = useDroppable({ id: column.config._id });

  const uniqueOrders = column.orders.filter(
    (order, index, self) => self.findIndex((o) => o.orderId === order.orderId) === index
  );

  return (
    <section
      ref={setNodeRef}
      className={cn(
        "vehicles-in-shop rounded-lg border bg-white transition-colors dark:bg-[#111827]",
        isOver ? "border-teal-400" : "border-slate-200 dark:border-[#243044]"
      )}
    >
      <header className="flex items-center justify-between gap-3 border-b border-slate-100 px-3 py-2.5 dark:border-[#243044]">
        <button
          type="button"
          className="inline-flex items-center gap-1 text-sm font-semibold text-slate-800 hover:text-teal-700 dark:text-slate-300 dark:hover:text-teal-400"
          onClick={() => onToggleCollapse(column.config._id)}
          aria-label={
            isCollapsed
              ? t("vehicles.expandStage", { stage: column.config.name })
              : t("vehicles.collapseStage", { stage: column.config.name })
          }
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
          ) : (
            <ChevronDown className="h-4 w-4" strokeWidth={1.5} />
          )}
          {column.config.name}
        </button>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-[#1A2234] dark:text-slate-300">
          {column.orders.length}
        </span>
      </header>

      {!isCollapsed ? (
        <SortableContext items={uniqueOrders.map((order) => order.orderId)} strategy={verticalListSortingStrategy}>
          {uniqueOrders.length === 0 ? (
            <p className="px-3 py-3 text-xs text-slate-500 dark:text-slate-400">{t("vehicles.emptyStage")}</p>
          ) : (
            <div className="space-y-1.5 p-2">
              {uniqueOrders.map((order) => (
                <VehicleRow key={order.orderId} order={order} />
              ))}
            </div>
          )}
        </SortableContext>
      ) : null}
    </section>
  );
};
