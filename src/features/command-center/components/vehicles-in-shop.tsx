"use client";

import { useCallback, useState } from "react";
import { RefreshCw, Wrench } from "lucide-react";
import { useTranslations } from "next-intl";

import { useVehiclesInShop } from "../hooks/use-vehicles-in-shop";

import { useCommandCenterDnd } from "./command-center-dnd-context";
import { VehicleStageGroup } from "./vehicle-stage-group";

export const VehiclesInShop = () => {
  const t = useTranslations("commandCenter");
  const vehicles = useVehiclesInShop();
  const { displayColumns } = useCommandCenterDnd();
  const [collapsedStageIds, setCollapsedStageIds] = useState<Set<string>>(new Set());

  const handleToggleCollapse = useCallback((columnId: string) => {
    setCollapsedStageIds((prev) => {
      const next = new Set(prev);
      if (next.has(columnId)) {
        next.delete(columnId);
      } else {
        next.add(columnId);
      }
      return next;
    });
  }, []);

  return (
    <section
      className="rounded-lg border border-slate-200 bg-white p-4 dark:border-[#243044] dark:bg-[#111827]"
      id="command-center-vehicles"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Wrench className="h-4 w-4 text-slate-600 dark:text-slate-400" strokeWidth={1.5} />
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">{t("vehicles.heading")}</h2>
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-100 px-1.5 text-[10px] font-semibold text-slate-700 dark:bg-[#1A2234] dark:text-slate-300">
            {vehicles.data.rows.length}
          </span>
        </div>
      </div>

      {vehicles.isLoading ? (
        <div className="flex h-16 items-center justify-center gap-2 rounded bg-slate-100 text-xs text-slate-600 dark:bg-[#1A2234] dark:text-slate-400">
          <RefreshCw className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />
          {t("quickActions.refreshing")}
        </div>
      ) : vehicles.data.rows.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">{t("vehicles.empty")}</p>
      ) : (
        <div className="space-y-2">
          {displayColumns.map((column) => (
            <VehicleStageGroup
              key={column.config._id}
              column={column}
              isCollapsed={collapsedStageIds.has(column.config._id)}
              onToggleCollapse={handleToggleCollapse}
            />
          ))}
        </div>
      )}
    </section>
  );
};
