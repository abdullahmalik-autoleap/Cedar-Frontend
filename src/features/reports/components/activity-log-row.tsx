"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useLocale } from "next-intl";

import { cn } from "@/shared/lib/cn";
import type { ActivityLogRecord } from "../types/api-report-types";

import { ActivityLogModuleBadge, getActivityLogModuleBadgeConfig } from "./activity-log-module-badge";

interface ActivityLogRowProps {
  record: ActivityLogRecord;
  isExpanded: boolean;
  isLastInGroup: boolean;
  detailLink: string | null;
  viewLabel: string;
  unknownUserLabel: string;
  noActivityLabel: string;
  onToggle: () => void;
}

export const ActivityLogRow = ({
  record,
  isExpanded,
  isLastInGroup,
  detailLink,
  viewLabel,
  unknownUserLabel,
  noActivityLabel,
  onToggle,
}: ActivityLogRowProps) => {
  const locale = useLocale();
  const timestamp = record.createdAt ?? record.eventDateTime ?? null;
  const moduleConfig = getActivityLogModuleBadgeConfig(record.moduleName);

  return (
    <div className="relative pl-7">
      <span
        className={cn("absolute left-2.5 top-4 z-10 h-2.5 w-2.5 rounded-full", moduleConfig.dotClassName)}
        aria-hidden
      />
      {!isLastInGroup ? (
        <span className="absolute left-[15px] top-6 h-[calc(100%-8px)] w-px bg-gray-200 dark:bg-gray-700" aria-hidden />
      ) : null}

      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isExpanded}
        className="flex w-full items-start gap-3 rounded-lg px-3 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-gray-800/60"
      >
        <div className="w-20 shrink-0 pt-0.5 font-mono text-xs text-gray-500 dark:text-gray-400">
          {formatTime(timestamp, locale)}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
            {record.actionBy?.trim() || unknownUserLabel}
          </p>
          <p className="mt-0.5 truncate text-sm text-gray-700 dark:text-gray-300">
            {record.title?.trim() || noActivityLabel}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <ActivityLogModuleBadge moduleName={record.moduleName} />
          {detailLink ? (
            <Link
              href={detailLink}
              onClick={(event) => event.stopPropagation()}
              className="rounded-md px-1.5 py-1 text-xs font-medium text-teal-700 transition-colors hover:bg-teal-50 dark:text-teal-300 dark:hover:bg-teal-900/30"
            >
              {viewLabel}
            </Link>
          ) : null}
          <ChevronDown
            className={cn("h-4 w-4 shrink-0 text-gray-400 transition-transform", isExpanded && "rotate-180")}
            strokeWidth={1.5}
            aria-hidden
          />
        </div>
      </button>

      {isExpanded ? (
        <div className="mx-3 mb-2 ml-24 rounded-md bg-slate-50/70 px-3 py-2 text-xs text-gray-600 dark:bg-gray-800/50 dark:text-gray-300">
          {record.text ? <p className="leading-relaxed">{record.text}</p> : null}
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-gray-500 dark:text-gray-400">
            {record.IP ? <span className="font-mono">IP: {record.IP}</span> : null}
            {record.heading ? <span>{record.heading}</span> : null}
            {record.appLogCode ? <span className="font-mono">Code: {record.appLogCode}</span> : null}
          </div>
        </div>
      ) : null}
    </div>
  );
};

const formatTime = (value: string | null, locale: string) => {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "—";
  return new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }).format(parsed);
};
