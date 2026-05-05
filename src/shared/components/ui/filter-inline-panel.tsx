"use client";

import type { ReactNode } from "react";
import { RotateCcw, X } from "lucide-react";

interface FilterInlinePanelProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  clearAllLabel: string;
  closeLabel: string;
  activeCount: number;
  onClearAll: () => void;
  children: ReactNode;
}

export const FilterInlinePanel = ({
  isOpen,
  onClose,
  title,
  clearAllLabel,
  closeLabel,
  activeCount,
  onClearAll,
  children,
}: FilterInlinePanelProps) => {
  if (!isOpen) return null;

  return (
    <>
      <button
        type="button"
        aria-label={closeLabel}
        onClick={onClose}
        className="fixed inset-0 z-30 cursor-default bg-transparent"
      />
      <section className="absolute left-0 right-0 top-full z-40 mt-2 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-xl dark:border-gray-700 dark:bg-gray-900">
        <div className="mb-3 flex items-center justify-between border-b border-gray-200 pb-2 dark:border-gray-700">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{title}</h2>
          <div className="flex items-center gap-2">
            {activeCount > 0 ? (
              <button
                type="button"
                onClick={onClearAll}
                className="flex items-center gap-1 text-xs text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <RotateCcw className="h-3 w-3" strokeWidth={1.5} />
                {clearAllLabel}
              </button>
            ) : null}
            <button
              type="button"
              onClick={onClose}
              className="rounded p-1 text-gray-400 transition-colors hover:bg-slate-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300"
              aria-label={closeLabel}
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">{children}</div>
      </section>
    </>
  );
};
