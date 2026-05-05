"use client";

import type { ReactNode } from "react";
import { DndContext, DragOverlay } from "@dnd-kit/core";

import { useCommandCenterDndHandlers } from "../hooks/use-command-center-dnd-handlers";
import { multiContainerCollision } from "../lib/command-center-dnd-column-helpers";

import { AssignTechDialog } from "./assign-tech-dialog";
import { CommandCenterDragOverlayPreview } from "./command-center-drag-overlay-preview";
import { CommandCenterDndProviderContext } from "./command-center-dnd-context";

// ── Types ────────────────────────────────────────────

interface CommandCenterDndProviderProps {
  children: ReactNode;
}

// ── Component ───────────────────────────────────────

export const CommandCenterDndProvider = ({ children }: CommandCenterDndProviderProps) => {
  const {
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
    techDragLabel,
  } = useCommandCenterDndHandlers();

  return (
    <CommandCenterDndProviderContext value={contextValue}>
      <DndContext
        sensors={sensors}
        collisionDetection={multiContainerCollision}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        {children}
        <DragOverlay dropAnimation={null}>
          <CommandCenterDragOverlayPreview
            draggingKind={draggingKind}
            activeVehicleCard={activeVehicleCard}
            activeTechInitials={activeTechInitials}
            techDragLabel={techDragLabel}
          />
        </DragOverlay>
      </DndContext>

      {pendingAssign ? (
        <AssignTechDialog
          key={pendingAssign.nonce}
          tech={pendingAssign.tech}
          order={pendingAssign.order}
          open
          onClose={() => setPendingAssign(null)}
        />
      ) : null}
    </CommandCenterDndProviderContext>
  );
};
