"use client";

import { useCallback, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import type { WorkboardEnhancedTag, WorkboardOrderCard } from "../types";

import type { WorkboardFilters } from "../types";
import type { WorkboardCreateTagFormValues } from "../lib/create-workboard-tag-schema";
import { useWorkboardTagMutations } from "../hooks/use-workboard-tag-mutations";

import {
  WORKBOARD_TAG_LIST_TAB,
  type WorkboardTagListTab,
  WorkboardTagPickerPanel,
} from "./workboard-tag-picker-panel";
import { WorkboardTagCreatePanel } from "./workboard-tag-create-panel";
import { WorkboardTagIconPickerPanel } from "./workboard-tag-icon-picker-panel";

type OverlayView = "picker" | "create" | "icons";

interface IconDraft {
  iconId: string;
  icon: string;
  iconName: string;
}

interface WorkboardAddTagOverlayProps {
  open: boolean;
  anchorRect: DOMRect | null;
  onClose: () => void;
  card: WorkboardOrderCard;
  structureTags: WorkboardEnhancedTag[];
  filters?: WorkboardFilters;
}

function computePopoverPosition(rect: DOMRect): {
  left: number;
  top: number;
  width: number;
  maxHeight: number;
} {
  const margin = 8;
  const width = 380;
  const maxHeight = Math.min(Math.floor(window.innerHeight * 0.88), 580);

  let left = rect.left;
  let top = rect.bottom + margin;
  if (left + width > window.innerWidth - margin) {
    left = window.innerWidth - width - margin;
  }
  if (left < margin) left = margin;
  if (top + maxHeight > window.innerHeight - margin) {
    top = Math.max(margin, rect.top - margin - maxHeight);
  }
  return { left, top, width, maxHeight };
}

export function WorkboardAddTagOverlay({
  open,
  anchorRect,
  onClose,
  card,
  structureTags,
  filters,
}: WorkboardAddTagOverlayProps) {
  const t = useTranslations("workBoard");
  const { applyTag, createAndApplyTag, toggleFavorite, updateTag } = useWorkboardTagMutations(filters);

  const [view, setView] = useState<OverlayView>("picker");
  const [createMode, setCreateMode] = useState<"create" | "edit">("create");
  const [editingTag, setEditingTag] = useState<WorkboardEnhancedTag | undefined>(undefined);
  const [iconDraft, setIconDraft] = useState<IconDraft | null>(null);
  const [listTab, setListTab] = useState<WorkboardTagListTab>(WORKBOARD_TAG_LIST_TAB.RECENT);

  const position = useMemo(
    () => (open && anchorRect ? computePopoverPosition(anchorRect) : null),
    [open, anchorRect]
  );

  const handleSelectTag = useCallback(
    async (tag: WorkboardEnhancedTag) => {
      try {
        await applyTag.mutateAsync({ card, tag });
        toast.success(t("tagApplySuccess"));
        onClose();
      } catch {
        toast.error(t("tagApplyError"));
      }
    },
    [applyTag, card, onClose, t]
  );

  const handleToggleFavorite = useCallback(
    async (tag: WorkboardEnhancedTag) => {
      try {
        await toggleFavorite.mutateAsync({
          tag,
          isFavorite: !(tag.isFavorite ?? false),
        });
      } catch {
        toast.error(t("tagFavoriteError"));
      }
    },
    [toggleFavorite, t]
  );

  const handleEditTag = useCallback((tag: WorkboardEnhancedTag) => {
    setEditingTag(tag);
    setCreateMode("edit");
    setIconDraft(null);
    setView("create");
  }, []);

  const handleCreateSubmit = useCallback(
    async (values: WorkboardCreateTagFormValues) => {
      try {
        if (createMode === "edit" && editingTag) {
          await updateTag.mutateAsync({
            tagId: editingTag._id,
            body: {
              name: values.name,
              type: "enhancedTag",
              color: values.color,
              tagCategory: values.tagCategory,
              iconId: values.iconId,
              icon: values.icon,
              iconName: values.iconName,
            },
          });
          toast.success(t("tagUpdateSuccess"));
          onClose();
          return;
        }
        await createAndApplyTag.mutateAsync({
          card,
          body: {
            name: values.name,
            type: "enhancedTag",
            color: values.color,
            tagCategory: values.tagCategory,
            iconId: values.iconId,
            icon: values.icon,
            iconName: values.iconName,
          },
        });
        toast.success(t("tagCreateSuccess"));
        onClose();
      } catch {
        toast.error(createMode === "edit" ? t("tagUpdateError") : t("tagCreateError"));
      }
    },
    [card, createAndApplyTag, createMode, editingTag, onClose, t, updateTag]
  );

  const busy =
    applyTag.isPending || createAndApplyTag.isPending || updateTag.isPending || toggleFavorite.isPending;

  if (!open || !position || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <>
      <button
        type="button"
        className="fixed inset-0 z-[9998] cursor-default bg-black/15 dark:bg-black/30"
        onClick={onClose}
        aria-label={t("tagCloseOverlay")}
      />
      <div
        role="dialog"
        aria-label={t("tagPickerTitle")}
        className="fixed z-[9999] flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-900"
        style={{
          left: position.left,
          top: position.top,
          width: position.width,
          maxHeight: position.maxHeight,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {view === "picker" ? (
          <WorkboardTagPickerPanel
            tab={listTab}
            onTabChange={setListTab}
            onNewTag={() => {
              setCreateMode("create");
              setEditingTag(undefined);
              setIconDraft(null);
              setView("create");
            }}
            onSelectTag={handleSelectTag}
            onToggleFavorite={handleToggleFavorite}
            onEditTag={handleEditTag}
            selectedTagIds={card.tags.map((tag) => tag.tagId)}
            isRowBusy={busy}
          />
        ) : null}

        {view === "create" ? (
          <WorkboardTagCreatePanel
            mode={createMode}
            initialTag={editingTag}
            iconDraft={iconDraft}
            onOpenIconPicker={() => setView("icons")}
            onBack={() => {
              setView("picker");
              setCreateMode("create");
              setEditingTag(undefined);
              setIconDraft(null);
            }}
            onDismiss={onClose}
            onSubmitForm={handleCreateSubmit}
            isSubmitting={createAndApplyTag.isPending || updateTag.isPending}
          />
        ) : null}

        {view === "icons" ? (
          <WorkboardTagIconPickerPanel
            structureTags={structureTags}
            onBack={() => setView("create")}
            onPick={(pick) => {
              setIconDraft(pick);
              setView("create");
            }}
          />
        ) : null}
      </div>
    </>,
    document.body
  );
}
