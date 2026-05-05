"use client";

import type { ReactNode } from "react";
import { createContext, useContext } from "react";

import type { WorkboardOrderCard } from "../types";

import type { CommandCenterDragKind, VehiclesInShopColumn } from "../types";

export type { CommandCenterDragKind };

export interface CommandCenterDndContextValue {
  displayColumns: VehiclesInShopColumn[];
  activeVehicleCard: WorkboardOrderCard | null;
  activeTechInitials: string | null;
  draggingKind: CommandCenterDragKind;
  /** Row `orderId` while a technician drag is over that vehicle card (sortable id or tech-drop id). */
  techHoverOrderId: string | null;
}

const CommandCenterDndContext = createContext<CommandCenterDndContextValue | null>(null);

export function CommandCenterDndProviderContext({
  value,
  children,
}: {
  value: CommandCenterDndContextValue;
  children: ReactNode;
}) {
  return <CommandCenterDndContext.Provider value={value}>{children}</CommandCenterDndContext.Provider>;
}

export function useCommandCenterDnd(): CommandCenterDndContextValue {
  const ctx = useContext(CommandCenterDndContext);
  if (!ctx) {
    throw new Error("useCommandCenterDnd must be used within CommandCenterDndProvider");
  }
  return ctx;
}
