"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import {
  format,
  parseISO,
  isToday,
  isThisWeek,
  startOfDay,
} from "date-fns";
import { X, Search, AlertTriangle, RefreshCw } from "lucide-react";
import type {
  AppointmentRequestGroup,
  AppointmentRequest,
} from "@/features/calendar/types";
import { AppointmentRequestCard } from "./appointment-request-card";

type DateFilter = "upcoming" | "today" | "thisWeek" | "all";

interface AppointmentRequestsPanelProps {
  requests: AppointmentRequestGroup[];
  requestTab: "pending" | "declined";
  loading: boolean;
  error: boolean;
  onTabChange: (tab: "pending" | "declined") => void;
  onClose: () => void;
  onAccept: (id: string) => void;
  onDecline: (id: string) => void;
  onRestore: (id: string) => void;
  onRetry: () => void;
  onSearchChange: (search: string) => void;
}

function matchesSearch(req: AppointmentRequest, query: string): boolean {
  if (!query) return true;
  const q = query.toLowerCase();
  const fields = [
    req.customer.firstName,
    req.customer.lastName,
    req.code,
    req.vehicle?.name,
    req.vehicle?.make,
    req.vehicle?.model,
    req.description,
    req.customer.phone,
    req.customer.email,
  ];
  return fields.some((f) => f?.toLowerCase().includes(q));
}

function matchesDateFilter(req: AppointmentRequest, filter: DateFilter): boolean {
  if (filter === "all") return true;
  const date = parseISO(req.startDateTime);
  if (filter === "today") return isToday(date);
  if (filter === "thisWeek") return isThisWeek(date, { weekStartsOn: 0 });
  return date >= startOfDay(new Date());
}

function SkeletonCard() {
  return (
    <div className="mx-2 my-1.5 rounded-lg border border-gray-200 dark:border-gray-700 px-3 py-2.5 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-3 w-24 bg-gray-200 dark:bg-gray-700 rounded" />
        <div className="h-2.5 w-12 bg-gray-200 dark:bg-gray-700 rounded" />
      </div>
      <div className="h-2.5 w-32 bg-gray-200 dark:bg-gray-700 rounded mt-2" />
      <div className="h-2.5 w-20 bg-gray-200 dark:bg-gray-700 rounded mt-2" />
      <div className="flex gap-1 mt-2">
        <div className="h-4 w-16 bg-gray-200 dark:bg-gray-700 rounded-full" />
        <div className="h-4 w-12 bg-gray-200 dark:bg-gray-700 rounded-full" />
      </div>
    </div>
  );
}

export function AppointmentRequestsPanel({
  requests,
  requestTab,
  loading,
  error,
  onTabChange,
  onClose,
  onAccept,
  onDecline,
  onRestore,
  onRetry,
  onSearchChange,
}: AppointmentRequestsPanelProps) {
  const t = useTranslations("calendar");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState<DateFilter>("upcoming");

  const handleSearchChange = (value: string) => {
    setSearch(value);
    onSearchChange(value);
  };

  const filteredRequests = useMemo(() => {
    return requests
      .map((group) => ({
        ...group,
        records: group.records.filter(
          (req) =>
            matchesSearch(req, search) && matchesDateFilter(req, dateFilter)
        ),
      }))
      .filter((group) => group.records.length > 0);
  }, [requests, search, dateFilter]);

  const totalCount = requests.reduce((sum, g) => sum + g.records.length, 0);

  const dateFilters: { key: DateFilter; label: string }[] = [
    { key: "upcoming", label: t("upcoming") },
    { key: "today", label: t("today") },
    { key: "thisWeek", label: t("thisWeek") },
    { key: "all", label: t("all") },
  ];

  const showContent = !loading && !error;
  const isEmpty = showContent && filteredRequests.length === 0;

  return (
    <div className="appointment-requests-panel w-[280px] border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 flex flex-col shrink-0">
      {/* Header */}
      <div className="px-3 py-2.5 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              {t("appointmentRequests")}
            </h3>
            {totalCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-400">
                {totalCount}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-slate-500 transition-colors hover:bg-slate-100 dark:text-gray-400 dark:hover:bg-gray-800"
          >
            <X size={14} strokeWidth={1.5} className="text-gray-400" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1.5 mb-2">
          <button
            onClick={() => onTabChange("pending")}
            className={`inline-flex h-8 flex-1 items-center justify-center rounded-lg text-xs font-semibold transition-colors ${
              requestTab === "pending"
                ? "bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400 shadow-sm"
                : "text-gray-500 dark:text-gray-400 hover:bg-slate-50 dark:hover:bg-gray-800"
            }`}
          >
            {t("pending")}
          </button>
          <button
            onClick={() => onTabChange("declined")}
            className={`inline-flex h-8 flex-1 items-center justify-center rounded-lg text-xs font-semibold transition-colors ${
              requestTab === "declined"
                ? "bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400 shadow-sm"
                : "text-gray-500 dark:text-gray-400 hover:bg-slate-50 dark:hover:bg-gray-800"
            }`}
          >
            {t("declined")}
          </button>
        </div>

        {/* Date filter */}
        <div className="flex gap-1 mb-2">
          {dateFilters.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setDateFilter(key)}
              className={`inline-flex h-7 items-center justify-center rounded-lg px-2 text-[10px] font-semibold transition-colors ${
                dateFilter === key
                  ? "bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900"
                  : "text-gray-500 dark:text-gray-400 hover:bg-slate-50 dark:hover:bg-gray-800"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <Search
            size={13}
            strokeWidth={1.5}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder={t("search")}
            className="w-full pl-8 pr-2 py-1.5 text-[11px] rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-teal-600 dark:focus:ring-teal-400 transition-shadow"
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto pb-1">
        {loading && (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        )}

        {!loading && error && (
          <div className="flex flex-col items-center gap-2 py-8 px-4 text-center">
            <AlertTriangle className="w-6 h-6 text-amber-500" />
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {t("loadError")}
            </span>
            <button
              onClick={onRetry}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-teal-700 transition-colors hover:bg-slate-50 dark:border-gray-700 dark:bg-gray-900 dark:text-teal-400 dark:hover:bg-gray-800"
            >
              <RefreshCw className="w-3 h-3" />
              {t("retryLoad")}
            </button>
          </div>
        )}

        {isEmpty && (
          <div className="text-center text-xs text-gray-400 dark:text-gray-500 py-8 px-4">
            {search ? t("noSearchResults") : t("noRequests")}
          </div>
        )}

        {showContent &&
          filteredRequests.map((group) => (
            <div key={group._id.date}>
              <div className="px-3 py-1.5 text-[10px] font-semibold text-gray-500 dark:text-gray-400 bg-slate-50 dark:bg-gray-950 sticky top-0 z-10">
                {format(parseISO(group._id.date), "EEEE, MMM d")}
              </div>
              {group.records.map((req) => (
                <AppointmentRequestCard
                  key={req._id}
                  request={req}
                  isExpanded={expandedId === req._id}
                  onToggleExpand={() =>
                    setExpandedId((prev) =>
                      prev === req._id ? null : req._id
                    )
                  }
                  mode={requestTab}
                  onAccept={onAccept}
                  onDecline={onDecline}
                  onRestore={onRestore}
                />
              ))}
            </div>
          ))}
      </div>
    </div>
  );
}
