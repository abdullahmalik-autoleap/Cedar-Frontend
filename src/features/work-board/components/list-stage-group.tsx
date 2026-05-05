"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";

import type { WorkboardColumn } from "../types";

import { ListRow } from "./list-row";

interface ListStageGroupProps {
  column: WorkboardColumn;
  visibleOrderIds: string[];
  selectedOrderIds: Set<string>;
  isCollapsed: boolean;
  onToggleCollapse: (columnId: string) => void;
  onToggleSelected: (orderId: string, checked: boolean) => void;
  onToggleSelectAllInStage: (columnId: string, orderIds: string[], checked: boolean) => void;
}

export const ListStageGroup = ({
  column,
  visibleOrderIds,
  selectedOrderIds,
  isCollapsed,
  onToggleCollapse,
  onToggleSelected,
  onToggleSelectAllInStage,
}: ListStageGroupProps) => {
  const t = useTranslations("workBoard");

  const { setNodeRef, isOver } = useDroppable({
    id: column.config._id,
  });

  const selectedInStage = visibleOrderIds.filter((orderId) => selectedOrderIds.has(orderId)).length;
  const allVisibleSelected = visibleOrderIds.length > 0 && selectedInStage === visibleOrderIds.length;

  return (
    <section
      ref={setNodeRef}
      className={`rounded-lg border bg-white shadow-sm transition-colors dark:bg-gray-900 ${
        isOver ? "border-teal-400 dark:border-teal-500" : "border-slate-200 dark:border-gray-700"
      }`}
      aria-label={column.config.name}
    >
      <header className="flex items-center gap-3 border-b border-slate-100 px-4 py-3 dark:border-gray-800">
        <button
          type="button"
          onClick={() => onToggleCollapse(column.config._id)}
          className="inline-flex items-center gap-1 text-sm font-semibold text-slate-800 hover:text-teal-700 dark:text-slate-200 dark:hover:text-teal-400"
          aria-label={
            isCollapsed
              ? t("listExpandStage", { stage: column.config.name })
              : t("listCollapseStage", { stage: column.config.name })
          }
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
          ) : (
            <ChevronDown className="h-4 w-4" strokeWidth={1.5} />
          )}
          {column.config.name}
        </button>

        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-gray-800 dark:text-slate-300">
          {visibleOrderIds.length}
        </span>
      </header>

      {!isCollapsed ? (
        <div className="overflow-x-auto">
          <table className="min-w-full table-fixed">
            <thead className="bg-slate-50 dark:bg-gray-800/60">
              <tr>
                <th className="w-12 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  <span className="sr-only">{t("listDragRow")}</span>
                </th>
                <th className="w-12 px-2 py-2 text-left">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={(event) =>
                      onToggleSelectAllInStage(
                        column.config._id,
                        visibleOrderIds,
                        event.target.checked
                      )
                    }
                    aria-label={t("listSelectAll", { stage: column.config.name })}
                    className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-500 dark:border-gray-600 dark:bg-gray-800 dark:text-teal-500"
                  />
                </th>
                <th className="px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {t("listCodeColumn")}
                </th>
                <th className="px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {t("listCustomerColumn")}
                </th>
                <th className="px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {t("listVehicleColumn")}
                </th>
                <th className="w-20 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {t("listPriorityColumn")}
                </th>
                <th className="w-24 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {t("listServicesColumn")}
                </th>
                <th className="w-24 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {t("listAgingColumn")}
                </th>
                <th className="w-32 px-2 py-2 text-right text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {t("listTotalColumn")}
                </th>
              </tr>
            </thead>

            <SortableContext items={visibleOrderIds} strategy={verticalListSortingStrategy}>
              <tbody>
                {column.orders.filter((order) => visibleOrderIds.includes(order.orderId)).length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-4 text-sm text-slate-500 dark:text-slate-400">
                      {t("listEmptyStage")}
                    </td>
                  </tr>
                ) : (
                  column.orders
                    .filter((order) => visibleOrderIds.includes(order.orderId))
                    .map((order) => (
                      <ListRow
                        key={order.orderId}
                        card={order}
                        isSelected={selectedOrderIds.has(order.orderId)}
                        onToggleSelected={onToggleSelected}
                      />
                    ))
                )}
              </tbody>
            </SortableContext>
          </table>
        </div>
      ) : null}
    </section>
  );
};
