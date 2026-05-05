"use client"; // Client: keyboard shortcuts for inbox navigation

import { useEffect } from "react";

import type { ChatConversation } from "../types";

interface UseMessagingShortcutsArgs {
  getSearchInput: () => HTMLInputElement | null;
  onSelectConversation: (conversation: ChatConversation) => void;
  orderedConversations: ChatConversation[];
  selectedId: string | null;
}

export function useMessagingShortcuts({
  getSearchInput,
  onSelectConversation,
  orderedConversations,
  selectedId,
}: UseMessagingShortcutsArgs) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.target instanceof HTMLTextAreaElement) return;
      if (event.target instanceof HTMLInputElement && event.key !== "Escape") return;
      if (orderedConversations.length === 0) return;

      if (event.key === "/") {
        event.preventDefault();
        getSearchInput()?.focus();
        return;
      }

      if (event.key !== "j" && event.key !== "k") return;
      event.preventDefault();
      const selectedIndex = orderedConversations.findIndex(
        (conversation) => conversation._id === selectedId
      );
      const offset = event.key === "j" ? 1 : -1;
      const nextIndex =
        selectedIndex < 0
          ? 0
          : Math.max(0, Math.min(orderedConversations.length - 1, selectedIndex + offset));
      const nextConversation = orderedConversations[nextIndex];
      if (!nextConversation) return;
      onSelectConversation(nextConversation);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [getSearchInput, onSelectConversation, orderedConversations, selectedId]);
}
