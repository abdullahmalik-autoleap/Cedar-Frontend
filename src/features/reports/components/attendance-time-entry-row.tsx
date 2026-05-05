"use client";

import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import type { AttendanceDetailRecord } from "../types/api-report-types";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/cn";

interface AttendanceTimeEntryRowProps {
  entry: AttendanceDetailRecord;
  isSaving: boolean;
  onSave: (entry: AttendanceDetailRecord, start: string, end: string) => Promise<void>;
  onDelete: (entry: AttendanceDetailRecord) => Promise<void>;
}

export const AttendanceTimeEntryRow = ({
  entry,
  isSaving,
  onSave,
  onDelete,
}: AttendanceTimeEntryRowProps) => {
  const t = useTranslations("reports.attendance");
  const [isEditing, setIsEditing] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [startValue, setStartValue] = useState(() => toTimeInput(entry.start));
  const [endValue, setEndValue] = useState(() => toTimeInput(entry.end));

  const typeLabel = useMemo(() => {
    const split = entry.splitField?.toUpperCase();
    if (split === "CLOCK_IN") return t("detailTypeClockIn");
    if (split === "CLOCK_OUT") return t("detailTypeClockOut");
    if ((entry.workType ?? "").toLowerCase() === "clock") return t("detailEntryTypeClock");
    return t("detailEntryTypeService");
  }, [entry.splitField, entry.workType, t]);

  const displayDuration = useMemo(() => {
    if (typeof entry.duration === "number" && Number.isFinite(entry.duration)) {
      return `${Math.round(entry.duration * 100) / 100}h`;
    }

    if (!entry.start || !entry.end) {
      return "—";
    }

    const start = new Date(entry.start);
    const end = new Date(entry.end);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      return "—";
    }

    const hours = (end.getTime() - start.getTime()) / 3_600_000;
    return `${Math.round(hours * 100) / 100}h`;
  }, [entry.duration, entry.end, entry.start]);

  return (
    <>
      <tr className="border-b border-slate-100 dark:border-slate-800">
        <td className="py-2 pr-2">
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            {typeLabel}
          </span>
        </td>
        <td className="py-2 pr-2 text-sm text-slate-700 dark:text-slate-200">
          {isEditing ? (
            <input
              type="time"
              value={startValue}
              onChange={(event) => setStartValue(event.target.value)}
              disabled={isSaving}
              className="rounded-md border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
            />
          ) : (
            formatDateTime(entry.start)
          )}
        </td>
        <td className="py-2 pr-2 text-sm text-slate-700 dark:text-slate-200">
          {isEditing ? (
            <input
              type="time"
              value={endValue}
              onChange={(event) => setEndValue(event.target.value)}
              disabled={isSaving}
              className="rounded-md border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
            />
          ) : (
            formatDateTime(entry.end)
          )}
        </td>
        <td className="py-2 pr-2 text-sm font-mono text-slate-700 dark:text-slate-200">{displayDuration}</td>
        <td className="py-2 pr-2 text-sm text-slate-700 dark:text-slate-200">
          {entry.ro ? `RO#${entry.ro}` : "—"}
          {entry.service ? (
            <span className="ml-1 text-xs text-slate-500 dark:text-slate-400">{entry.service}</span>
          ) : null}
        </td>
        <td className="py-2 text-right">
          <div className="flex justify-end gap-2">
            {entry.history?.length ? (
              <button
                type="button"
                onClick={() => setShowHistory((value) => !value)}
                className="rounded-md px-2 py-1 text-xs text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {showHistory ? t("detailHideHistory") : t("detailShowHistory")}
              </button>
            ) : null}
            {isEditing ? (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  className="px-2 py-1 text-xs"
                  onClick={() => {
                    setIsEditing(false);
                    setStartValue(toTimeInput(entry.start));
                    setEndValue(toTimeInput(entry.end));
                  }}
                  disabled={isSaving}
                >
                  {t("detailCancel")}
                </Button>
                <Button
                  type="button"
                  className="px-2 py-1 text-xs"
                  onClick={async () => {
                    await onSave(entry, startValue, endValue);
                    setIsEditing(false);
                  }}
                  disabled={isSaving}
                >
                  {t("detailSave")}
                </Button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="rounded-md px-2 py-1 text-xs text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  onClick={() => setIsEditing(true)}
                  disabled={isSaving}
                >
                  {t("detailEdit")}
                </button>
                <button
                  type="button"
                  className={cn(
                    "rounded-md px-2 py-1 text-xs text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-950/40",
                    isSaving && "opacity-60"
                  )}
                  onClick={async () => {
                    await onDelete(entry);
                  }}
                  disabled={isSaving}
                >
                  {t("detailDelete")}
                </button>
              </>
            )}
          </div>
        </td>
      </tr>
      {showHistory ? (
        <tr className="border-b border-slate-100 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/40">
          <td className="py-2 pl-3 pr-2 text-xs text-slate-500 dark:text-slate-400" colSpan={6}>
            <div className="space-y-1">
              {entry.history?.map((item, index) => (
                <p key={`${entry._id}-history-${index}`}>
                  {t("detailHistoryEntry", {
                    createdAt: formatDateTime(item.createdAt as string | undefined),
                    updatedAt: formatDateTime(item.updatedAt as string | undefined),
                  })}
                </p>
              ))}
            </div>
          </td>
        </tr>
      ) : null}
    </>
  );
};

function formatDateTime(value: string | undefined): string {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleString();
}

function toTimeInput(value: string | undefined): string {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  const hour = String(parsed.getHours()).padStart(2, "0");
  const minute = String(parsed.getMinutes()).padStart(2, "0");
  return `${hour}:${minute}`;
}
