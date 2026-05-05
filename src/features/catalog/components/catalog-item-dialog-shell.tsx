"use client";

import type { MouseEvent, ReactNode } from "react";
import { useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export interface CatalogItemDialogSection {
  id: string;
  label: string;
}

interface CatalogItemDialogShellProps {
  open: boolean;
  onClose: () => void;
  title: string;
  closeAriaLabel: string;
  ariaLabelledBy: string;
  subtitle?: string;
  dataTestId?: string;
  navAriaLabel?: string;
  sections?: CatalogItemDialogSection[];
  activeSectionId?: string;
  onSectionSelect?: (id: string) => void;
  /** Extra content rendered between the title and the close button in the header. */
  headerExtra?: ReactNode;
  body: ReactNode;
  footerLeft?: ReactNode;
  footerRight: ReactNode;
}

export const CatalogItemDialogShell = ({
  open,
  onClose,
  title,
  closeAriaLabel,
  ariaLabelledBy,
  subtitle,
  dataTestId,
  navAriaLabel,
  sections = [],
  activeSectionId,
  onSectionSelect,
  body,
  headerExtra,
  footerLeft,
  footerRight,
}: CatalogItemDialogShellProps) => {
  const panelRef = useRef<HTMLDivElement>(null);

  const handleOverlayPointer = useCallback(
    (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        onClose();
      }
    },
    [onClose]
  );

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-3 md:p-6"
      role="presentation"
      onMouseDown={handleOverlayPointer}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={ariaLabelledBy}
        data-testid={dataTestId}
        className="flex h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-navy-600 dark:bg-navy-900"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-slate-800 px-6 py-4 dark:border-navy-600 dark:bg-navy-950">
          <div>
            <h2 id={ariaLabelledBy} className="text-base font-semibold text-white">
              {title}
            </h2>
            {subtitle ? <p className="mt-1 text-sm text-slate-300">{subtitle}</p> : null}
          </div>
          <div className="flex items-center gap-3">
            {headerExtra ?? null}
            <button
              type="button"
              onClick={onClose}
              aria-label={closeAriaLabel}
              className="rounded-full p-1.5 text-slate-300 hover:bg-slate-700 dark:text-slate-400 dark:hover:bg-navy-700"
            >
              <X size={18} strokeWidth={1.5} />
            </button>
          </div>
        </header>

        <div className="flex min-h-0 flex-1 overflow-hidden">
          {sections.length > 0 ? (
            <nav
              aria-label={navAriaLabel ?? title}
              className="hidden w-52 shrink-0 flex-col border-r border-slate-200 bg-white py-4 dark:border-navy-600 dark:bg-navy-900 md:flex"
            >
              {sections.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => onSectionSelect?.(section.id)}
                  className={[
                    "px-5 py-2.5 text-left text-sm transition-colors",
                    activeSectionId === section.id
                      ? "font-semibold text-teal-700 dark:text-teal-400"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200",
                  ].join(" ")}
                >
                  {section.label}
                </button>
              ))}
            </nav>
          ) : null}
          <div className="flex-1 overflow-y-auto">{body}</div>
        </div>

        <footer className="flex shrink-0 items-center justify-between border-t border-slate-200 px-6 py-4 dark:border-navy-600">
          {footerLeft ?? <span />}
          <div className="flex gap-2">{footerRight}</div>
        </footer>
      </div>
    </div>,
    document.body
  );
};
