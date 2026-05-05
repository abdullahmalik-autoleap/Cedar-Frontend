"use client";

import { useEffect } from "react";
import type { RefObject } from "react";

/**
 * Closes a dropdown / popover when the user clicks outside the container or
 * presses Escape.
 *
 * Uses the capture phase for `mousedown` so it still fires when ancestors
 * (e.g. the entity-management slideover) call `e.stopPropagation()` on the
 * bubble phase.
 */
export function useDropdownDismiss<T extends HTMLElement>(
  open: boolean,
  containerRef: RefObject<T | null>,
  onDismiss: () => void
): void {
  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      const node = containerRef.current;
      if (node && !node.contains(event.target as Node)) {
        onDismiss();
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onDismiss();
    }

    document.addEventListener("mousedown", handleClickOutside, true);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside, true);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open, containerRef, onDismiss]);
}
