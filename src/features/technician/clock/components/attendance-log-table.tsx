"use client"; // Client: renders dynamic log entries from hook data

import { AlertCircle, Clock, Pause, Play, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";

import type { DetailedAttendanceLogRecord } from "../../types";
import { formatHoursDecimal, formatLogTimestamp } from "../../jobs/lib/timer-utils";

// ── Types ────────────────────────────────────────────

interface AttendanceLogTableProps {
  records: DetailedAttendanceLogRecord[];
  isLoading: boolean;
  isError: boolean;
  onRetry?: () => void;
}

// ── Helpers ──────────────────────────────────────────

const ACTION_ICON_MAP: Record<string, typeof Play> = {
  inprogress: Play,
  pause: Pause,
  completed: Clock,
  clockin: Play,
  clockout: RotateCcw,
};

function getActionIcon(action: string) {
  return ACTION_ICON_MAP[action] ?? Clock;
}

const ACTION_COLOR_MAP: Record<string, string> = {
  inprogress: "text-teal-700 bg-teal-50",
  pause: "text-amber-700 bg-amber-50",
  completed: "text-blue-700 bg-blue-50",
};

function getActionColor(action: string) {
  return ACTION_COLOR_MAP[action] ?? "text-slate-700 bg-slate-50";
}

// ── Component ────────────────────────────────────────

export const AttendanceLogTable = ({
  records,
  isLoading,
  isError,
  onRetry,
}: AttendanceLogTableProps) => {
  const t = useTranslations("techTimesheet");

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-16 animate-pulse rounded-lg bg-slate-50"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-red-700 bg-red-700/5 p-6">
        <AlertCircle className="h-6 w-6 text-red-700" />
        <p className="text-sm text-red-700">
          {t("loadError")}
        </p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="rounded-full bg-red-700/10 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-700/20"
          >
            {t("retry")}
          </button>
        )}
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center">
        <Clock className="h-8 w-8 text-slate-300" />
        <p className="text-sm text-slate-700">
          {t("noLogs")}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-slate-400">
        {t("totalEntries", { count: records.length })}
      </p>
      {records.map((record) => (
        <AttendanceLogRow key={record._id} record={record} />
      ))}
    </div>
  );
};

// ── Row ──────────────────────────────────────────────

const AttendanceLogRow = ({ record }: { record: DetailedAttendanceLogRecord }) => {
  const t = useTranslations("techTimesheet");
  const Icon = getActionIcon(record.action);
  const colorClasses = getActionColor(record.action);

  const actionKey = `action_${record.action}` as
    | "action_inprogress"
    | "action_pause"
    | "action_completed"
    | "action_clockin"
    | "action_clockout";
  const actionLabel = t.has(actionKey) ? t(actionKey) : record.action;

  const durationHours = record.duration / 60;

  return (
    <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${colorClasses}`}
      >
        <Icon className="h-4 w-4" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-medium text-slate-900">
            {record.service || record.order}
          </p>
          {record.code && (
            <span className="shrink-0 rounded-lg bg-slate-50 px-1.5 py-0.5 text-xs font-medium text-slate-700">
              #{record.code}
            </span>
          )}
        </div>
        <p className="text-xs text-slate-700">
          {actionLabel} · {formatLogTimestamp(record.start)}
        </p>
      </div>

      <div className="shrink-0 text-right">
        <p className="text-sm font-semibold text-slate-900">
          {formatHoursDecimal(durationHours)}
        </p>
      </div>
    </div>
  );
};
