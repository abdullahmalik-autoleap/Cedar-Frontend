"use client";



import { Button } from "@/shared/components/ui/button";
import { CircleAlert, ChevronRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";

import { KpiMetric, KpiMetricSkeleton } from "@/shared/components/ui/kpi-metric";
import { cn } from "@/shared/lib/cn";
import { toError } from "@/shared/lib/to-error";
import { useLocation } from "@/shared/providers/location-provider";

import { useAttendanceReport } from "../hooks/use-attendance-report";
import { useReportsRange } from "../hooks/use-reports-range";
import { apiScope } from "../types";
import { AttendanceDetailFlyout } from "./attendance-detail-flyout";
import { AttendanceEmployeeRow } from "./attendance-employee-row";
import { ReportPageHeader } from "./report-page-header";

export const AttendanceReportScreen = () => {
  const t = useTranslations("reports.attendance");
  const locale = useLocale();
  const { startIso, endIso } = useReportsRange();
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();
  const scope = apiScope(selectedCompanyId, selectedShopId);
  const [liveMode, setLiveMode] = useState(false);
  const [liveNowMs, setLiveNowMs] = useState(() => Date.now());
  const [detailFlyoutOpen, setDetailFlyoutOpen] = useState(false);
  const [detailEmployeeId, setDetailEmployeeId] = useState<string | null>(null);
  const [detailEmployeeName, setDetailEmployeeName] = useState<string | null>(null);
  const [detailEmployeeRole, setDetailEmployeeRole] = useState<string | null>(null);
  const [detailDate, setDetailDate] = useState<string | null>(null);

  const params = useMemo((): AttendanceLogParams | null => {
    if (!selectedShopId) return null;
    return {
      startDate: startIso,
      endDate: endIso,
      shopIds: selectedShopId,
      totalHours: 0,
    };
  }, [endIso, selectedShopId, startIso]);

  const todayIso = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }, []);

  const liveParams = useMemo((): AttendanceLogParams | null => {
    if (!selectedShopId) return null;
    return {
      startDate: todayIso,
      endDate: todayIso,
      shopIds: selectedShopId,
      totalHours: 0,
    };
  }, [selectedShopId, todayIso]);

  const query = useAttendanceReport(params, selectedCompanyId, selectedShopId, locationLoading);
  const liveAttendanceQuery = useAttendanceReport(
    liveParams,
    selectedCompanyId,
    selectedShopId,
    locationLoading
  );
  const employeeListQuery = {
    data: [] as Array<{ _id: string; firstName: string; lastName: string; role: string; clockedIn: boolean; isInActive: boolean }>,
    isLoading: false,
    isError: false,
    error: null,
  };
  const rows = query.data?.records ?? [];
  const liveRows = liveAttendanceQuery.data?.records ?? [];

  useEffect(() => {
    if (!liveMode) return;
    const timer = window.setInterval(() => setLiveNowMs(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, [liveMode]);

  const days = useMemo<string[]>(() => {
    const set = new Set<string>();
    for (const row of rows) {
      for (const day of row.timesheetsPerDay ?? []) {
        if (day.date) set.add(day.date.slice(0, 10));
      }
    }
    return Array.from(set).sort();
  }, [rows]);

  const normalizedRows = useMemo(() => {
    return rows
      .map((row) => {
        const dayHours = new Map<string, number>();
        for (const day of row.timesheetsPerDay ?? []) {
          if (!day.date || typeof day.clockedHours !== "number" || Number.isNaN(day.clockedHours)) {
            continue;
          }
          dayHours.set(day.date.slice(0, 10), day.clockedHours);
        }

        const firstName = row.employee?.firstName?.trim() ?? "";
        const lastName = row.employee?.lastName?.trim() ?? "";
        const fullName = `${firstName} ${lastName}`.trim();

        return {
          id: row._id ?? row.employee?._id ?? fullName,
          employeeId: row.employee?._id ?? null,
          employeeName: fullName || t("unknownEmployee"),
          role: row.employee?.role?.trim() ?? null,
          totalHours: typeof row.totalHours === "number" && Number.isFinite(row.totalHours) ? row.totalHours : null,
          dayHours,
        };
      })
      .sort((a, b) => a.employeeName.localeCompare(b.employeeName, locale));
  }, [locale, rows, t]);

  const totalEmployees = normalizedRows.length;
  const totalClockedHours = useMemo(
    () =>
      normalizedRows.reduce((sum, row) => {
        if (typeof row.totalHours !== "number") return sum;
        return sum + row.totalHours;
      }, 0),
    [normalizedRows]
  );
  const averageHoursPerEmployee =
    totalEmployees > 0 ? totalClockedHours / totalEmployees : 0;
  const currentlyClockedInCount = useMemo(
    () =>
      (employeeListQuery.data ?? []).filter(
        (employee) => employee.clockedIn && !employee.isInActive
      ).length,
    [employeeListQuery.data]
  );
  const clockedInEmployeeIds = useMemo(
    () =>
      new Set(
        (employeeListQuery.data ?? [])
          .filter((employee) => employee.clockedIn && !employee.isInActive)
          .map((employee) => employee._id)
      ),
    [employeeListQuery.data]
  );
  const maxTotalHours = useMemo(
    () =>
      normalizedRows.reduce((max, row) => {
        if (typeof row.totalHours !== "number") return max;
        return Math.max(max, row.totalHours);
      }, 0),
    [normalizedRows]
  );
  const rangeDayCount = useMemo(() => countDaysInRange(startIso, endIso), [endIso, startIso]);
  const showSummaryMode = rangeDayCount > 7;

  const liveTodayHoursByEmployee = useMemo(() => {
    const map = new Map<string, number>();
    for (const row of liveRows) {
      const employeeId = row.employee?._id ?? row._id;
      if (!employeeId) continue;
      const value =
        typeof row.totalHours === "number" && Number.isFinite(row.totalHours)
          ? row.totalHours
          : 0;
      map.set(employeeId, value);
    }
    return map;
  }, [liveRows]);

  const livePeopleRows = useMemo(() => {
    return (employeeListQuery.data ?? [])
      .filter((employee) => employee.clockedIn && !employee.isInActive)
      .map((employee) => {
        const maybeClockStart = extractClockStartIso(employee as unknown as Record<string, unknown>);
        const durationMs =
          maybeClockStart != null ? Math.max(0, liveNowMs - maybeClockStart.getTime()) : null;
        const fallbackHours = liveTodayHoursByEmployee.get(employee._id) ?? 0;

        return {
          id: employee._id,
          name: `${employee.firstName} ${employee.lastName}`.trim() || t("unknownEmployee"),
          role: employee.role ?? null,
          startIso: maybeClockStart?.toISOString() ?? null,
          durationMs,
          fallbackHours,
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name, locale));
  }, [employeeListQuery.data, liveNowMs, liveTodayHoursByEmployee, locale, t]);

  const dayTotals = useMemo(() => {
    const totals = new Map<string, number>();
    for (const day of days) totals.set(day, 0);
    for (const row of normalizedRows) {
      for (const day of days) {
        const value = row.dayHours.get(day);
        if (typeof value !== "number") continue;
        totals.set(day, (totals.get(day) ?? 0) + value);
      }
    }
    return totals;
  }, [days, normalizedRows]);

  const handleExportCsv = () => {
    if (!normalizedRows.length || !days.length) return;

    const dateHeaders = days.map((day) =>
      new Date(`${day}T00:00:00Z`).toLocaleDateString(locale, {
        month: "short",
        day: "numeric",
      })
    );
    const headers = [t("colEmployee"), ...dateHeaders, t("colTotalHours")];

    const csvRows = normalizedRows.map((row) => {
      const values = days.map((day) => {
        const value = row.dayHours.get(day);
        return typeof value === "number" ? formatHoursForCsv(value) : "";
      });

      return [row.employeeName, ...values, row.totalHours == null ? "" : formatHoursForCsv(row.totalHours)];
    });

    const totalsRow = [
      t("totalRow"),
      ...days.map((day) => formatHoursForCsv(dayTotals.get(day) ?? 0)),
      formatHoursForCsv(totalClockedHours),
    ];

    const csv = [headers, ...csvRows, totalsRow]
      .map((cells) => cells.map(escapeCsv).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `attendance-log-${startIso}-to-${endIso}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const isPrimaryLoading = query.isLoading || employeeListQuery.isLoading;

  const openDetailFlyout = ({
    employeeId,
    employeeName,
    employeeRole,
    date,
  }: {
    employeeId: string;
    employeeName: string;
    employeeRole: string | null;
    date: string | null;
  }) => {
    setDetailEmployeeId(employeeId);
    setDetailEmployeeName(employeeName);
    setDetailEmployeeRole(employeeRole);
    setDetailDate(date);
    setDetailFlyoutOpen(true);
  };

  return (
    <div data-testid="attendance-report-screen">
      <ReportPageHeader
        title={t("title")}
        subtitle={`${t("subtitle")} ${t("clickToViewEdit")}`}
        showDateBasis={false}
        extraControls={
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500">
              {t("liveModeLabel")}
            </span>
            <button
              type="button"
              onClick={() => setLiveMode((value) => !value)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors",
                liveMode
                  ? "border-red-500 bg-red-50 text-red-700 hover:bg-red-100 dark:border-red-500/70 dark:bg-red-950/30 dark:text-red-300 dark:hover:bg-red-950/50"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800"
              )}
              aria-pressed={liveMode}
            >
              <span
                className={cn(
                  "h-2.5 w-2.5 rounded-full",
                  liveMode
                    ? "bg-red-500 shadow-[0_0_0_3px_rgba(239,68,68,0.2)] animate-pulse"
                    : "bg-slate-400"
                )}
              />
              <span>{liveMode ? t("liveModeOn") : t("liveModeOff")}</span>
            </button>
          </div>
        }
        actions={
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={liveMode || !normalizedRows.length || !days.length}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800"
          >
            {t("exportCsv")}
          </button>
        }
      />

      {!selectedShopId ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">{t("noShop")}</p>
      ) : query.error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          <p>{t("error", { message: toError(query.error)?.message ?? "Unknown error" })}</p>
          <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void query.refetch()}>{t("retry")}</Button>
        </div>
      ) : isPrimaryLoading ? (
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <KpiMetricSkeleton key={idx} />
          ))}
        </section>
      ) : liveMode ? (
        <div className="space-y-4">
          <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">{t("liveSummaryHeading")}</h2>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <KpiMetric
                label={t("kpiCurrentlyClockedIn")}
                value={formatCount(livePeopleRows.length, locale)}
                helpText={t("helpCurrentlyClockedIn")}
              />
              <KpiMetric
                label={t("kpiLiveAvgDuration")}
                value={formatLiveAverageDuration(livePeopleRows)}
                helpText={t("helpLiveAvgDuration")}
              />
              <KpiMetric
                label={t("kpiLiveLongest")}
                value={formatLiveLongestDuration(livePeopleRows)}
                helpText={t("helpLiveLongest")}
              />
              <KpiMetric
                label={t("kpiLiveTodayHours")}
                value={formatHours(
                  livePeopleRows.reduce((sum, row) => sum + row.fallbackHours, 0)
                )}
                helpText={t("helpLiveTodayHours")}
              />
            </dl>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">{t("liveListHeading")}</h2>
            {!livePeopleRows.length ? (
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">{t("liveEmpty")}</p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700">
                      <th className="py-2 pr-2 font-medium text-slate-600 dark:text-slate-300">{t("colEmployee")}</th>
                      <th className="py-2 pr-2 font-medium text-slate-600 dark:text-slate-300">{t("liveColRole")}</th>
                      <th className="py-2 pr-2 text-right font-medium text-slate-600 dark:text-slate-300">{t("liveColClockedFor")}</th>
                      <th className="py-2 text-right font-medium text-slate-600 dark:text-slate-300">{t("liveColClockedToday")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {livePeopleRows.map((row) => (
                      <tr key={row.id} className="border-b border-slate-100 dark:border-slate-800">
                        <td className="py-2 pr-2 text-slate-800 dark:text-slate-100">{row.name}</td>
                        <td className="py-2 pr-2 text-slate-600 dark:text-slate-300">{row.role ? formatRole(row.role) : "—"}</td>
                        <td className="py-2 pr-2 text-right font-mono text-slate-900 dark:text-slate-100">
                          {row.durationMs != null
                            ? formatDuration(row.durationMs)
                            : t("liveDurationFallback")}
                        </td>
                        <td className="py-2 text-right font-mono text-slate-900 dark:text-slate-100">
                          {formatHours(row.fallbackHours)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      ) : normalizedRows.length === 0 ? (
        <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center dark:border-slate-700 dark:bg-slate-900">
          <CircleAlert className="h-5 w-5 text-slate-500 dark:text-slate-400" strokeWidth={1.5} aria-hidden />
          <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">{t("empty")}</p>
        </div>
      ) : (
        <div className="space-y-4">
          <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">{t("summaryHeading")}</h2>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <KpiMetric
                label={t("kpiEmployees")}
                value={formatCount(totalEmployees, locale)}
                helpText={t("helpEmployees")}
              />
              <KpiMetric
                label={t("kpiCurrentlyClockedIn")}
                value={
                  employeeListQuery.isLoading
                    ? "—"
                    : formatCount(currentlyClockedInCount, locale)
                }
                status={currentlyClockedInCount > 0 ? "good" : undefined}
                helpText={t("helpCurrentlyClockedIn")}
                onClick={() => setLiveMode((value) => !value)}
              />
              <KpiMetric
                label={t("kpiTotalClockedHours")}
                value={formatHours(totalClockedHours)}
                helpText={t("helpTotalClockedHours")}
              />
              <KpiMetric
                label={t("kpiAvgHours")}
                value={formatHours(averageHoursPerEmployee)}
                status={
                  averageHoursPerEmployee === 0
                    ? "problem"
                    : averageHoursPerEmployee < 4
                      ? "caution"
                      : undefined
                }
                helpText={t("helpAvgHours")}
              />
            </dl>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">{t("listHeading")}</h2>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{t("hoursLegend")}</p>

            {showSummaryMode ? (
              <div className="mt-3 space-y-2">
                {normalizedRows.map((row) => (
                  <AttendanceEmployeeRow
                    key={row.id}
                    employeeName={row.employeeName}
                    roleLabel={row.role ? formatRole(row.role) : null}
                    isClockedIn={row.employeeId ? clockedInEmployeeIds.has(row.employeeId) : false}
                    totalHoursLabel={row.totalHours == null ? "—" : formatHours(row.totalHours)}
                    hoursPercent={
                      typeof row.totalHours === "number" && maxTotalHours > 0
                        ? (row.totalHours / maxTotalHours) * 100
                        : 0
                    }
                    clockedInNowLabel={t("clockedInNow")}
                    viewLogsLabel={t("viewLogs")}
                    onOpen={() =>
                      row.employeeId
                        ? openDetailFlyout({
                            employeeId: row.employeeId,
                            employeeName: row.employeeName,
                            employeeRole: row.role,
                            date: null,
                          })
                        : undefined
                    }
                    disabled={!row.employeeId}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[980px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700">
                      <th className="sticky left-0 z-10 bg-white py-2 pr-2 font-medium text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                        {t("colEmployee")}
                      </th>
                      {days.map((day) => (
                        <th key={day} className="py-2 pr-2 text-right font-medium text-slate-600 dark:text-slate-300">
                          {formatDayHeader(day, locale)}
                        </th>
                      ))}
                      <th className="py-2 pr-2 text-right font-medium text-slate-600 dark:text-slate-300">{t("colTotalHours")}</th>
                      <th className="py-2 text-right font-medium text-slate-600 dark:text-slate-300">{t("colView")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {normalizedRows.map((row) => (
                      <tr
                        key={row.id}
                        className="group border-b border-slate-100 transition-colors hover:bg-slate-50/70 dark:border-slate-800 dark:hover:bg-slate-800/40"
                      >
                        <td className="sticky left-0 z-10 bg-white py-2 pr-2 dark:bg-slate-900 group-hover:bg-slate-50/70 dark:group-hover:bg-slate-800/40">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              className="text-left text-teal-700 underline-offset-2 hover:underline dark:text-teal-300"
                              onClick={() =>
                                row.employeeId
                                  ? openDetailFlyout({
                                      employeeId: row.employeeId,
                                      employeeName: row.employeeName,
                                      employeeRole: row.role,
                                      date: null,
                                    })
                                  : undefined
                              }
                              disabled={!row.employeeId}
                            >
                              {row.employeeName}
                            </button>
                            {row.role ? (
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                {formatRole(row.role)}
                              </span>
                            ) : null}
                          </div>
                        </td>
                        {days.map((day) => {
                          const value = row.dayHours.get(day);
                          return (
                            <td
                              key={`${row.id}-${day}`}
                              className={cn(
                                "py-2 pr-2 text-right font-mono",
                                getHourTone(value)
                              )}
                            >
                              <button
                                type="button"
                                className="w-full text-right hover:underline disabled:cursor-not-allowed disabled:no-underline"
                                onClick={() =>
                                  row.employeeId
                                    ? openDetailFlyout({
                                        employeeId: row.employeeId,
                                        employeeName: row.employeeName,
                                        employeeRole: row.role,
                                        date: day,
                                      })
                                    : undefined
                                }
                                disabled={!row.employeeId}
                              >
                                {value == null ? "—" : formatHours(value)}
                              </button>
                            </td>
                          );
                        })}
                        <td className={cn("py-2 pr-2 text-right font-mono", getHourTone(row.totalHours))}>
                          {row.totalHours == null ? "—" : formatHours(row.totalHours)}
                        </td>
                        <td className="py-2 text-right">
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline disabled:cursor-not-allowed disabled:text-slate-400 dark:text-teal-300 dark:disabled:text-slate-500"
                            onClick={() =>
                              row.employeeId
                                ? openDetailFlyout({
                                    employeeId: row.employeeId,
                                    employeeName: row.employeeName,
                                    employeeRole: row.role,
                                    date: null,
                                  })
                                : undefined
                            }
                            disabled={!row.employeeId}
                          >
                            {t("viewLogs")}
                            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-slate-300 bg-slate-50/80 dark:border-slate-700 dark:bg-slate-800/50">
                      <th className="sticky left-0 z-10 bg-slate-50/80 py-2 pr-2 text-left text-sm font-semibold text-slate-700 dark:bg-slate-800/50 dark:text-slate-200">
                        {t("totalRow")}
                      </th>
                      {days.map((day) => (
                        <th key={`total-${day}`} className="py-2 pr-2 text-right font-mono text-sm text-slate-800 dark:text-slate-100">
                          {formatHours(dayTotals.get(day) ?? 0)}
                        </th>
                      ))}
                      <th className="py-2 pr-2 text-right font-mono text-sm text-slate-900 dark:text-slate-100">
                        {formatHours(totalClockedHours)}
                      </th>
                      <th className="py-2" />
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      <AttendanceDetailFlyout
        open={detailFlyoutOpen}
        onClose={() => setDetailFlyoutOpen(false)}
        companyId={selectedCompanyId}
        shopId={selectedShopId}
        locationLoading={locationLoading}
        employeeId={detailEmployeeId}
        employeeName={detailEmployeeName}
        employeeRole={detailEmployeeRole}
        startDate={startIso}
        endDate={endIso}
        selectedDate={detailDate}
      />
    </div>
  );
};

const formatCount = (value: number, locale: string) =>
  new Intl.NumberFormat(locale).format(value);

const formatHours = (value: number) => `${Math.round(value * 10) / 10}h`;

const formatHoursForCsv = (value: number) => `${Math.round(value * 100) / 100}`;

const formatRole = (role: string) =>
  role
    .replace(/[_-]+/g, " ")
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());

const formatDayHeader = (day: string, locale: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString(locale, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

const getHourTone = (value: number | null | undefined) => {
  if (value == null) {
    return "text-slate-500 dark:text-slate-400";
  }
  if (value < 0 || value > 24) {
    return "text-red-700 dark:text-red-300";
  }
  if (value > 12) {
    return "text-amber-700 dark:text-amber-300";
  }
  if (value === 0) {
    return "text-slate-500 dark:text-slate-400";
  }
  return "text-slate-900 dark:text-slate-100";
};

const formatDuration = (durationMs: number) => {
  const totalMinutes = Math.floor(durationMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${String(minutes).padStart(2, "0")}m`;
};

const extractClockStartIso = (employee: Record<string, unknown>): Date | null => {
  const direct = employee.clockInStart;
  if (typeof direct === "string") {
    const parsed = new Date(direct);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  const clockInObj = employee.clockIn;
  if (clockInObj && typeof clockInObj === "object") {
    const start = (clockInObj as Record<string, unknown>).start;
    if (typeof start === "string") {
      const parsed = new Date(start);
      return Number.isNaN(parsed.getTime()) ? null : parsed;
    }
  }

  const lastClockIn = employee.lastClockIn;
  if (typeof lastClockIn === "string") {
    const parsed = new Date(lastClockIn);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  return null;
};

const formatLiveAverageDuration = (
  rows: { durationMs: number | null; fallbackHours: number }[]
) => {
  const withDuration = rows.filter((row) => row.durationMs != null);
  if (withDuration.length === 0) {
    if (!rows.length) return "—";
    const avgFallback = rows.reduce((sum, row) => sum + row.fallbackHours, 0) / rows.length;
    return formatHours(avgFallback);
  }

  const avgMs =
    withDuration.reduce((sum, row) => sum + (row.durationMs ?? 0), 0) / withDuration.length;
  return formatDuration(avgMs);
};

const formatLiveLongestDuration = (
  rows: { durationMs: number | null; fallbackHours: number }[]
) => {
  const longestMs = rows.reduce((max, row) => {
    if (row.durationMs == null) return max;
    return Math.max(max, row.durationMs);
  }, 0);

  if (longestMs > 0) return formatDuration(longestMs);
  if (!rows.length) return "—";
  return formatHours(Math.max(...rows.map((row) => row.fallbackHours)));
};

const escapeCsv = (value: string) => {
  if (value.includes(",") || value.includes("\"") || value.includes("\n")) {
    return `"${value.replace(/"/g, "\"\"")}"`;
  }
  return value;
};

const countDaysInRange = (startIso: string, endIso: string) => {
  const start = new Date(`${startIso}T00:00:00Z`);
  const end = new Date(`${endIso}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) return 0;
  return Math.floor((end.getTime() - start.getTime()) / 86_400_000) + 1;
};
