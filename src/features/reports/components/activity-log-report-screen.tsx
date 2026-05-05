"use client";

import { Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/shared/components/ui/button";
import { ListPagination } from "@/shared/components/ui/list-pagination";
import { toError } from "@/shared/lib/to-error";
import { useLocation } from "@/shared/providers/location-provider";
import type { ActivityLogParams, ActivityLogRecord } from "../types/api-report-types";

import {
  useActivityLogActors,
  useActivityLogAllRecords,
  useActivityLogReport,
} from "../hooks/use-activity-log-report";
import { useReportsRange } from "../hooks/use-reports-range";
import { ActivityLogRow } from "./activity-log-row";
import { ReportPageHeader } from "./report-page-header";

type ModuleFilter = "all" | "orders" | "appointments" | "users" | "other";

interface ActivityLogDateGroup {
  key: string;
  label: string;
  records: ActivityLogRecord[];
}

const PAGE_SIZE_OPTIONS = [25, 50, 100];

export const ActivityLogReportScreen = () => {
  const t = useTranslations("reports.activityLog");
  const locale = useLocale();
  const { startIso, endIso } = useReportsRange();
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [moduleFilter, setModuleFilter] = useState<ModuleFilter>("all");
  const [userFilter, setUserFilter] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);

  const rangeParams = useMemo(() => {
    if (!selectedShopId) return null;
    return {
      sortKey: "createdAt",
      sortOrder: -1 as const,
      startDate: startIso,
      endDate: endIso,
    };
  }, [endIso, selectedShopId, startIso]);

  const params = useMemo((): ActivityLogParams | null => {
    if (!selectedShopId) return null;
    return {
      page: pageIndex + 1,
      limit: pageSize,
      sortKey: rangeParams?.sortKey ?? "createdAt",
      sortOrder: rangeParams?.sortOrder ?? -1,
      startDate: rangeParams?.startDate ?? startIso,
      endDate: rangeParams?.endDate ?? endIso,
    };
  }, [endIso, pageIndex, pageSize, rangeParams, selectedShopId, startIso]);

  const query = useActivityLogReport(params, selectedCompanyId, selectedShopId, locationLoading);
  const actorsQuery = useActivityLogActors(rangeParams, selectedCompanyId, selectedShopId, locationLoading);
  const allRecordsQuery = useActivityLogAllRecords(
    rangeParams,
    selectedCompanyId,
    selectedShopId,
    locationLoading,
    Boolean(userFilter)
  );

  const baseRecords = userFilter ? (allRecordsQuery.data?.records ?? []) : (query.data?.records ?? []);
  const uniqueActors = actorsQuery.data ?? [];

  useEffect(() => {
    if (!userFilter) return;
    if (actorsQuery.isLoading) return;
    if (uniqueActors.includes(userFilter)) return;
    setUserFilter(null);
  }, [actorsQuery.isLoading, uniqueActors, userFilter]);

  const allFilteredRecords = useMemo(
    () =>
      baseRecords.filter(
        (record) =>
          matchesModuleFilter(record, moduleFilter) &&
          matchesUserFilter(record, userFilter) &&
          matchesSearch(record, searchTerm)
      ),
    [baseRecords, moduleFilter, searchTerm, userFilter]
  );

  const paginatedFilteredRecords = useMemo(() => {
    if (!userFilter) return allFilteredRecords;
    const start = pageIndex * pageSize;
    return allFilteredRecords.slice(start, start + pageSize);
  }, [allFilteredRecords, pageIndex, pageSize, userFilter]);

  const totalRecords = userFilter ? allFilteredRecords.length : (query.data?.metaData?.totalRecords ?? 0);
  const isLoading = query.isLoading || actorsQuery.isLoading || (Boolean(userFilter) && allRecordsQuery.isLoading);
  const isFetching = query.isFetching || actorsQuery.isFetching || (Boolean(userFilter) && allRecordsQuery.isFetching);
  const activeError = query.error ?? actorsQuery.error ?? (userFilter ? allRecordsQuery.error : null);

  useEffect(() => {
    setPageIndex(0);
  }, [startIso, endIso, userFilter]);

  const groupedRecords = useMemo(
    () => groupRecordsByDate(paginatedFilteredRecords, locale, t("today"), t("yesterday"), t("unknownDate")),
    [locale, paginatedFilteredRecords, t]
  );

  return (
    <div data-testid="activity-log-report-screen">
      <ReportPageHeader title={t("title")} subtitle={t("subtitle")} showDateBasis={false} />

      {!selectedShopId ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("noShop")}</p>
      ) : (
        <>
          <section className="mb-4 rounded-xl border border-gray-200 bg-white p-3 shadow-sm dark:border-gray-700 dark:bg-gray-900">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-1.5">
                {MODULE_FILTER_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setModuleFilter(option.value)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                      moduleFilter === option.value
                        ? "bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-200"
                        : "bg-slate-100 text-gray-600 hover:bg-slate-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                    }`}
                  >
                    {t(option.labelKey)}
                  </button>
                ))}
              </div>

              <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
                <label className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <span>{t("filterByUser")}</span>
                  <select
                    value={userFilter ?? ""}
                    onChange={(event) => {
                      const value = event.target.value;
                      setUserFilter(value.length > 0 ? value : null);
                      setPageIndex(0);
                    }}
                    disabled={actorsQuery.isLoading}
                    className="w-full rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-sm text-gray-700 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:focus:border-teal-400 dark:focus:ring-teal-400 sm:w-56"
                  >
                    <option value="">{t("filterAllUsers")}</option>
                    {uniqueActors.map((actor) => (
                      <option key={actor} value={actor}>
                        {actor}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="relative block w-full max-w-sm">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400"
                    strokeWidth={1.5}
                  />
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder={t("searchPlaceholder")}
                    aria-label={t("searchAriaLabel")}
                    className="w-full rounded-lg border border-gray-200 bg-white py-1.5 pl-9 pr-3 text-sm text-gray-900 placeholder-gray-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:placeholder-gray-500 dark:focus:border-teal-400 dark:focus:ring-teal-400"
                  />
                </label>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm dark:border-gray-700 dark:bg-gray-900">
            {activeError ? (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
                <p>{t("error", { message: toError(activeError)?.message ?? t("unknownError") })}</p>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  className="mt-2"
                  onClick={() => {
                    void query.refetch();
                    void actorsQuery.refetch();
                    if (userFilter) {
                      void allRecordsQuery.refetch();
                    }
                  }}
                >
                  {t("retry")}
                </Button>
              </div>
            ) : isLoading ? (
              <div className="space-y-2 py-2">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div key={index} className="h-12 animate-pulse rounded-md bg-slate-100 dark:bg-gray-800" />
                ))}
              </div>
            ) : groupedRecords.length === 0 ? (
              <p className="px-3 py-6 text-sm text-gray-500 dark:text-gray-400">{t("empty")}</p>
            ) : (
              <div className="space-y-4">
                {groupedRecords.map((group) => (
                  <div key={group.key}>
                    <h3 className="sticky top-0 z-10 border-b border-gray-100 bg-white px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-gray-400 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-500">
                      {group.label}
                    </h3>
                    <div className="space-y-0.5 pt-1">
                      {group.records.map((record, index) => {
                        const recordKey = record._id ?? `${group.key}-${index}`;
                        return (
                          <ActivityLogRow
                            key={recordKey}
                            record={record}
                            isExpanded={expandedRowId === recordKey}
                            isLastInGroup={index === group.records.length - 1}
                            detailLink={resolveActivityLogDetailLink(record)}
                            viewLabel={t("view")}
                            unknownUserLabel={t("unknownUser")}
                            noActivityLabel={t("noActivity")}
                            onToggle={() =>
                              setExpandedRowId((currentValue) => (currentValue === recordKey ? null : recordKey))
                            }
                          />
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-4 border-t border-gray-100 pt-3 dark:border-gray-800">
              <div className="mb-2 flex justify-end">
                <label className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <span>{t("rowsPerPage")}</span>
                  <select
                    value={String(pageSize)}
                    onChange={(event) => {
                      const nextSize = Number(event.target.value);
                      setPageSize(nextSize);
                      setPageIndex(0);
                    }}
                    className="rounded-md border border-gray-200 bg-white px-2 py-1 text-xs text-gray-700 focus:border-teal-500 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
                  >
                    {PAGE_SIZE_OPTIONS.map((size) => (
                      <option key={size} value={String(size)}>
                        {size}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <ListPagination
                page={pageIndex}
                pageSize={pageSize}
                totalCount={totalRecords}
                onPageChange={setPageIndex}
                rangeLabel={(start, end, total) => t("range", { start, end, total })}
                previousLabel={t("previous")}
                nextLabel={t("next")}
                disabled={isFetching}
              />
            </div>
          </section>
        </>
      )}
    </div>
  );
};

const MODULE_FILTER_OPTIONS: Array<{ value: ModuleFilter; labelKey: string }> = [
  { value: "all", labelKey: "filterAll" },
  { value: "orders", labelKey: "filterOrders" },
  { value: "appointments", labelKey: "filterAppointments" },
  { value: "users", labelKey: "filterUsers" },
  { value: "other", labelKey: "filterOther" },
];

const matchesModuleFilter = (record: ActivityLogRecord, filter: ModuleFilter) => {
  if (filter === "all") return true;
  const moduleName = record.moduleName?.toLowerCase();
  if (filter === "orders") return moduleName === "order";
  if (filter === "appointments") return moduleName === "calendar";
  if (filter === "users") return moduleName === "user";
  return !moduleName || !["order", "calendar", "user"].includes(moduleName);
};

const matchesSearch = (record: ActivityLogRecord, searchTerm: string) => {
  const trimmedSearch = searchTerm.trim().toLowerCase();
  if (!trimmedSearch) return true;
  const haystack = [record.actionBy, record.title, record.text].filter(Boolean).join(" ").toLowerCase();
  return haystack.includes(trimmedSearch);
};

const matchesUserFilter = (record: ActivityLogRecord, userFilter: string | null) => {
  if (!userFilter) return true;
  return record.actionBy?.trim() === userFilter;
};

const groupRecordsByDate = (
  records: ActivityLogRecord[],
  locale: string,
  todayLabel: string,
  yesterdayLabel: string,
  unknownDateLabel: string
): ActivityLogDateGroup[] => {
  const groups = new Map<string, ActivityLogDateGroup>();
  for (const record of records) {
    const timestamp = record.createdAt ?? record.eventDateTime;
    const parsed = timestamp ? new Date(timestamp) : null;
    const dateKey = parsed ? formatLocalDateKey(parsed) : "unknown";

    if (!groups.has(dateKey)) {
      groups.set(dateKey, {
        key: dateKey,
        label: resolveGroupLabel(parsed, locale, todayLabel, yesterdayLabel, unknownDateLabel),
        records: [],
      });
    }

    groups.get(dateKey)?.records.push(record);
  }

  return Array.from(groups.values());
};

const resolveGroupLabel = (
  date: Date | null,
  locale: string,
  todayLabel: string,
  yesterdayLabel: string,
  unknownDateLabel: string
) => {
  if (!date || Number.isNaN(date.getTime())) return unknownDateLabel;
  const today = new Date();
  const todayKey = formatLocalDateKey(today);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdayKey = formatLocalDateKey(yesterday);
  const key = formatLocalDateKey(date);
  if (key === todayKey) return todayLabel;
  if (key === yesterdayKey) return yesterdayLabel;
  return new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(date);
};

const formatLocalDateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const resolveActivityLogDetailLink = (record: ActivityLogRecord) => {
  const moduleName = record.moduleName?.toLowerCase();
  if (moduleName === "order" && record.appLogCode) {
    return `/repair-orders?search=${encodeURIComponent(record.appLogCode)}`;
  }
  if (moduleName === "calendar") {
    return "/calendar";
  }
  return null;
};
