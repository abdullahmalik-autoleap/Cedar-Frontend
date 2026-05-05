"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

interface ListPaginationProps {
  page: number;
  pageSize: number;
  totalCount: number;
  onPageChange: (page: number) => void;
  /** Pre-formatted "X–Y of Z" range label. Caller is responsible for i18n. */
  rangeLabel: (start: number, end: number, total: number) => string;
  previousLabel: string;
  nextLabel: string;
  disabled?: boolean;
}

export const ListPagination = ({
  page,
  pageSize,
  totalCount,
  onPageChange,
  rangeLabel,
  previousLabel,
  nextLabel,
  disabled,
}: ListPaginationProps) => {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const currentPage = Math.min(page, totalPages - 1);
  const start = totalCount === 0 ? 0 : currentPage * pageSize + 1;
  const end = Math.min((currentPage + 1) * pageSize, totalCount);
  const canPrev = currentPage > 0 && !disabled;
  const canNext = currentPage < totalPages - 1 && !disabled;

  return (
    <div className="flex flex-col gap-2 gap-x-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-gray-500 dark:text-gray-400">
        {rangeLabel(start, end, totalCount)}
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={!canPrev}
          onClick={() => onPageChange(currentPage - 1)}
          className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800"
        >
          <ChevronLeft className="h-4 w-4 shrink-0" strokeWidth={1.5} />
          {previousLabel}
        </button>
        <button
          type="button"
          disabled={!canNext}
          onClick={() => onPageChange(currentPage + 1)}
          className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800"
        >
          {nextLabel}
          <ChevronRight className="h-4 w-4 shrink-0" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
};
