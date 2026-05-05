"use client";

import {
  DndContext,
  DragOverlay,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
  type SensorDescriptor,
  type SensorOptions,
} from "@dnd-kit/core";

import type { ConcernCatalogSuggestion } from "../lib/concern-catalog-suggestion-types";
import type { ConcernStagedCatalogItem } from "../lib/repair-order-concern-draft";

interface CreateRepairOrderWorkspaceProps {
  ready: boolean;
  locationLoading: boolean;
  selectedShopId: string | null;
  loadingLabel: string;
  selectLocationLabel: string;
  loadErrorLabel: string;
  dndEnabled: boolean;
  sensors: SensorDescriptor<SensorOptions>[];
  collisionDetection: CollisionDetection;
  onDragStart: (event: DragStartEvent) => void;
  onDragEnd: (event: DragEndEvent) => void;
  onDragCancel: () => void;
  activeSuggestion: ConcernCatalogSuggestion | null;
  activeLineItem?: ConcernStagedCatalogItem | null;
  dragOverlayHint: string;
  /** When dragging multiple selected rail items, show this label instead of a single title. */
  multiDragOverlayLabel?: string | null;
  children: (context: { isDragActive: boolean }) => React.ReactNode;
  footer: React.ReactNode;
}

export const CreateRepairOrderWorkspace = ({
  ready,
  locationLoading,
  selectedShopId,
  loadingLabel,
  selectLocationLabel,
  loadErrorLabel,
  dndEnabled,
  sensors,
  collisionDetection,
  onDragStart,
  onDragEnd,
  onDragCancel,
  activeSuggestion,
  activeLineItem,
  dragOverlayHint,
  multiDragOverlayLabel = null,
  children,
  footer,
}: CreateRepairOrderWorkspaceProps) => {
  const isDragActive = activeSuggestion != null || activeLineItem != null;

  if (!ready) {
    return (
      <p className="text-sm text-stone-500 dark:text-zinc-400">
        {locationLoading
          ? loadingLabel
          : !selectedShopId
            ? selectLocationLabel
            : loadErrorLabel}
      </p>
    );
  }

  if (!dndEnabled) {
    return (
      <div className="flex h-full min-h-0 w-full flex-1 flex-col">
        {children({ isDragActive: false })}
        {footer}
      </div>
    );
  }

  const overlayContent = activeSuggestion ? (
    <div className="max-w-[200px] rounded-lg border border-teal-600/40 bg-white p-2 shadow-lg dark:bg-zinc-900">
      <p className="text-[10px] font-semibold uppercase text-teal-700 dark:text-teal-400">
        {dragOverlayHint}
      </p>
      <p className="text-sm font-semibold text-stone-900 dark:text-zinc-50">
        {multiDragOverlayLabel != null && multiDragOverlayLabel.length > 0
          ? multiDragOverlayLabel
          : activeSuggestion.title}
      </p>
    </div>
  ) : activeLineItem ? (
    <div className="max-w-xl rounded-lg border border-violet-400 bg-white px-2.5 py-2 text-xs shadow-lg dark:border-violet-600 dark:bg-zinc-900">
      <p className="font-medium text-stone-900 dark:text-zinc-50">{activeLineItem.title}</p>
      {activeLineItem.subtitle ? (
        <p className="mt-0.5 text-[10px] text-stone-500 dark:text-zinc-400">
          {activeLineItem.subtitle}
        </p>
      ) : null}
    </div>
  ) : null;

  return (
    <div className="flex h-full min-h-0 w-full flex-1 flex-col">
      <DndContext
        sensors={sensors}
        collisionDetection={collisionDetection}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        onDragCancel={onDragCancel}
      >
        {children({ isDragActive })}
        {footer}
        <DragOverlay dropAnimation={null}>
          {overlayContent}
        </DragOverlay>
      </DndContext>
    </div>
  );
};
