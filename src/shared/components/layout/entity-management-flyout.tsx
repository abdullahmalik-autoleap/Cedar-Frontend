"use client";

import type { ElementRef, MouseEvent, ReactNode } from "react";
import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";

interface EntityManagementFlyoutProps {
  open: boolean;
  onClose: () => void;
  titleId: string;
  title: ReactNode;
  description?: ReactNode;
  /** e.g. icon button to dismiss; overlay click still closes */
  headerActions?: ReactNode;
  children: ReactNode;
}

/**
 * Right-anchored full-height panel (~⅔ width from `md`) for create/edit flows.
 *
 * - Children should use a column layout: `flex min-h-0 flex-1 flex-col` with a
 *   scrollable main (`flex-1 overflow-y-auto`) and a `shrink-0` footer for actions
 *   (typically Close + Save). Optional: {@link useDebouncedAutosave} when a flow truly
 *   needs idle debounced persist instead of explicit Save.
 */
export function EntityManagementFlyout({
  open,
  onClose,
  titleId,
  title,
  description,
  headerActions,
  children,
}: EntityManagementFlyoutProps) {
  const panelRef = useRef<ElementRef<"aside">>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const handleOverlayPointer = useCallback(
    (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    },
    [onClose]
  );

  if (!open || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[10000] flex justify-end bg-black/40"
      role="presentation"
      onMouseDown={handleOverlayPointer}
    >
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex h-dvh w-full flex-col border-l border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-900 md:w-2/3"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-gray-200 px-6 py-4 dark:border-gray-700">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              {title}
            </h2>
            {description ? <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">{description}</div> : null}
          </div>
          {headerActions ? <div className="flex shrink-0 items-center gap-2">{headerActions}</div> : null}
        </header>
        {children}
      </aside>
    </div>,
    document.body
  );
}
