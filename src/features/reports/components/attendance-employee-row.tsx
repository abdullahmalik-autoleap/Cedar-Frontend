"use client";

import { ChevronRight } from "lucide-react";

interface AttendanceEmployeeRowProps {
  employeeName: string;
  roleLabel: string | null;
  isClockedIn: boolean;
  totalHoursLabel: string;
  hoursPercent: number;
  clockedInNowLabel: string;
  viewLogsLabel: string;
  onOpen: () => void;
  disabled?: boolean;
}

export const AttendanceEmployeeRow = ({
  employeeName,
  roleLabel,
  isClockedIn,
  totalHoursLabel,
  hoursPercent,
  clockedInNowLabel,
  viewLogsLabel,
  onOpen,
  disabled = false,
}: AttendanceEmployeeRowProps) => {
  const initials = getInitials(employeeName);

  return (
    <button
      type="button"
      onClick={onOpen}
      disabled={disabled}
      className="group flex w-full items-center gap-4 rounded-lg border border-slate-200 bg-white px-4 py-3 text-left transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800/70"
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-700 text-xs font-semibold text-white">
          {initials}
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">{employeeName}</p>
            {roleLabel ? (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {roleLabel}
              </span>
            ) : null}
            {isClockedIn ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                {clockedInNowLabel}
              </span>
            ) : null}
          </div>
          <div className="mt-2 h-1.5 w-full max-w-56 rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-teal-600 transition-all dark:bg-teal-500"
              style={{ width: `${Math.max(0, Math.min(100, hoursPercent))}%` }}
            />
          </div>
        </div>
      </div>

      <div className="shrink-0 text-right">
        <p className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">{totalHoursLabel}</p>
        <p className="mt-1 text-xs font-medium text-teal-700 group-hover:underline dark:text-teal-300">
          {viewLogsLabel}
        </p>
      </div>

      <ChevronRight
        className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-teal-600 dark:group-hover:text-teal-300"
        strokeWidth={1.5}
        aria-hidden
      />
    </button>
  );
};

function getInitials(name: string): string {
  const chunks = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!chunks.length) return "??";
  const firstChunk = chunks[0] ?? "";
  const lastChunk = chunks[chunks.length - 1] ?? "";
  if (chunks.length === 1) return firstChunk.slice(0, 2).toUpperCase();
  return `${firstChunk.charAt(0)}${lastChunk.charAt(0)}`.toUpperCase();
}
