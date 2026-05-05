"use client";

import { useCallback, useLayoutEffect, useState } from "react";
import type { RefObject } from "react";

// ── Types ────────────────────────────────────────────

type Placement = "above" | "below";

export interface MenuCoords {
  top: number;
  left: number;
  width: number;
  placement: Placement;
}

interface UseMenuPlacementOptions {
  estimatedHeight: number;
  onDismiss: () => void;
  minWidth?: number;
}

// ── Hook ─────────────────────────────────────────────

/**
 * Viewport-anchored placement for a portalled popover. Auto-flips above when
 * space below is tight; scroll dismisses rather than repositioning.
 */
export function useMenuPlacement(
  triggerRef: RefObject<HTMLElement | null>,
  open: boolean,
  { estimatedHeight, onDismiss, minWidth = 160 }: UseMenuPlacementOptions
): MenuCoords | null {
  const [coords, setCoords] = useState<MenuCoords | null>(null);

  const reposition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const flipAbove = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;

    setCoords({
      top: flipAbove ? rect.top - 4 : rect.bottom + 4,
      left: rect.left,
      width: Math.max(rect.width, minWidth),
      placement: flipAbove ? "above" : "below",
    });
  }, [triggerRef, estimatedHeight, minWidth]);

  useLayoutEffect(() => {
    if (!open) return;
    reposition();
    window.addEventListener("scroll", onDismiss, true);
    window.addEventListener("resize", reposition);
    return () => {
      window.removeEventListener("scroll", onDismiss, true);
      window.removeEventListener("resize", reposition);
    };
  }, [open, reposition, onDismiss]);

  return open ? coords : null;
}
