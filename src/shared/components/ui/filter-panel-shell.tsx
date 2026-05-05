"use client";

import type { ReactNode } from "react";
import { RotateCcw, X } from "lucide-react";

interface FilterPanelShellProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  clearAllLabel: string;
  closeLabel: string;
  activeCount: number;
  onClearAll: () => void;
  children: ReactNode;
}

export const FilterPanelShell = ({
  isOpen,
  onClose,
  title,
  clearAllLabel,
  closeLabel,
  activeCount,
  onClearAll,
  children,
}: FilterPanelShellProps) => {
  return (
    <>
      {isOpen ? (
        <div
          className="fixed inset-0 z-40 bg-black/20 dark:bg-black/40"
          onClick={onClose}
          aria-hidden
        />
      ) : null}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`fixed right-0 top-0 z-50 flex h-full w-80 flex-col border-l border-gray-200 bg-white shadow-xl transition-transform duration-200 dark:border-gray-700 dark:bg-gray-900 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-700">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{title}</h2>
          <div className="flex items-center gap-2">
            {activeCount > 0 ? (
              <button
                onClick={onClearAll}
                className="flex items-center gap-1 text-xs text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <RotateCcw className="h-3 w-3" strokeWidth={1.5} />
                {clearAllLabel}
              </button>
            ) : null}
            <button
              onClick={onClose}
              className="rounded p-1 text-gray-400 transition-colors hover:bg-slate-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300"
              aria-label={closeLabel}
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-3">
          <div className="flex flex-col gap-5">{children}</div>
        </div>
      </div>
    </>
  );
};
