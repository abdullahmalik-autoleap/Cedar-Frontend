"use client";

import type { WorkboardOrderCard } from "../types";

import type { CommandCenterDragKind } from "../types";

interface CommandCenterDragOverlayPreviewProps {
  draggingKind: CommandCenterDragKind;
  activeVehicleCard: WorkboardOrderCard | null;
  activeTechInitials: string | null;
  techDragLabel: string;
}

export const CommandCenterDragOverlayPreview = ({
  draggingKind,
  activeVehicleCard,
  activeTechInitials,
  techDragLabel,
}: CommandCenterDragOverlayPreviewProps) => (
  <>
    {draggingKind === "vehicleRow" && activeVehicleCard ? (
      <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-lg dark:border-[#243044] dark:bg-[#111827]">
        <p className="font-mono font-semibold text-slate-900 dark:text-slate-100">{activeVehicleCard.code}</p>
        <p className="text-slate-600 dark:text-slate-400">{activeVehicleCard.customer?.displayName}</p>
      </div>
    ) : null}
    {draggingKind === "tech" && activeTechInitials ? (
      <div className="flex items-center gap-2 rounded-lg border border-teal-200 bg-white px-3 py-2 shadow-lg dark:border-[rgba(153,246,228,0.35)] dark:bg-[#111827]">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700 dark:bg-[#243044] dark:text-slate-300">
          {activeTechInitials}
        </div>
        <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{techDragLabel}</span>
      </div>
    ) : null}
  </>
);
