"use client";

import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import type {
  AttendanceDetailListParams,
  AttendanceDetailRecord,
  AttendanceDetailStatsParams,
} from "../types/api-report-types";
import { EntityManagementFlyout } from "@/shared/components/layout/entity-management-flyout";
import { KpiMetric, KpiMetricSkeleton } from "@/shared/components/ui/kpi-metric";
import { toError } from "@/shared/lib/to-error";

import { useAttendanceDetail } from "../hooks/use-attendance-detail";
import { AttendanceAddEntryForm } from "./attendance-add-entry-form";
import { AttendanceTimeEntryRow } from "./attendance-time-entry-row";

type AttendanceDetailFilterMode = "all" | "clock" | "service";

interface AttendanceDetailFlyoutProps {
  open: boolean;
  onClose: () => void;
  companyId: string | null;
  shopId: string | null;
  locationLoading: boolean;
  employeeId: string | null;
  employeeName: string | null;
  employeeRole: string | null;
  startDate: string;
  endDate: string;
  selectedDate: string | null;
}

export const AttendanceDetailFlyout = ({
  open,
  onClose,
  companyId,
  shopId,
  locationLoading,
  employeeId,
  employeeName,
  employeeRole,
  startDate,
  endDate,
  selectedDate,
}: AttendanceDetailFlyoutProps) => {
  const t = useTranslations("reports.attendance");
  const [tab, setTab] = useState<"active" | "deleted">("active");
  const [filterMode, setFilterMode] = useState<AttendanceDetailFilterMode>("all");
  const [showAddForm, setShowAddForm] = useState(false);

  const effectiveStartDate = selectedDate ?? startDate;
  const effectiveEndDate = selectedDate ?? endDate;

  const statsParams = useMemo((): AttendanceDetailStatsParams | null => {
    if (!employeeId || !shopId) return null;
    return {
      techId: employeeId,
      startDate: effectiveStartDate,
      endDate: effectiveEndDate,
      shopIds: shopId,
    };
  }, [effectiveEndDate, effectiveStartDate, employeeId, shopId]);

  const listParams = useMemo((): AttendanceDetailListParams | null => {
    if (!employeeId || !shopId) return null;
    return {
      techId: employeeId,
      startDate: effectiveStartDate,
      endDate: effectiveEndDate,
      shopIds: shopId,
      page: 1,
      limit: 100,
      sortField: "start",
      sortOrder: 1,
      estimateId: "",
    };
  }, [effectiveEndDate, effectiveStartDate, employeeId, shopId]);

  const {
    statsQuery,
    activeListQuery,
    deletedListQuery,
    techServicesQuery,
    overlapMutation,
    updateEntryMutation,
    addEntryMutation,
  } = useAttendanceDetail({
    companyId,
    shopId,
    locationLoading,
    statsParams,
    listParams,
  });

  const rows = tab === "active" ? activeListQuery.data?.records ?? [] : deletedListQuery.data?.records ?? [];

  const filteredRows = useMemo(() => {
    const sorted = [...rows].sort((a, b) => {
      const aTime = new Date(a.start ?? "").getTime();
      const bTime = new Date(b.start ?? "").getTime();
      if (!Number.isFinite(aTime) && !Number.isFinite(bTime)) return 0;
      if (!Number.isFinite(aTime)) return 1;
      if (!Number.isFinite(bTime)) return -1;
      return aTime - bTime;
    });

    if (filterMode === "all") return sorted;
    if (filterMode === "clock") {
      return sorted.filter((item) => (item.workType ?? "").toLowerCase() === "clock");
    }
    return sorted.filter((item) => (item.workType ?? "").toLowerCase() !== "clock");
  }, [filterMode, rows]);

  const handleSaveEntry = async (entry: AttendanceDetailRecord, start: string, end: string) => {
    if (!employeeId || !employeeName) return;
    const startIso = applyLocalTime(entry.start ?? "", start);
    const endIso = applyLocalTime(entry.end ?? entry.start ?? "", end);
    if (!startIso || !endIso || startIso >= endIso) {
      toast.error(t("detailValidationEndAfterStart"));
      return;
    }

    const overlap = await overlapMutation.mutateAsync({
      techId: employeeId,
      startDate: toLocalDate(startIso),
      endDate: toLocalDate(endIso),
      startTime: toLocalTime(startIso),
      endTime: toLocalTime(endIso),
      action: entry.workType ?? "clock",
      _id: entry._id,
    });

    if (
      overlap.startTimeOverLap ||
      overlap.endTimeOverLap ||
      overlap.clockInDetected ||
      overlap.clockOutDetected
    ) {
      toast.error(t("detailOverlapDetected"));
      return;
    }

    await updateEntryMutation.mutateAsync({
      techId: employeeId,
      body: {
        payload: [
          {
            _id: entry._id ?? "",
            action: entry.action ?? null,
            duration: "",
            end: toLegacyDateTime(endIso),
            start: toLegacyDateTime(startIso),
            ro: entry.ro ?? "",
            service: entry.service ?? "",
            technician: employeeName,
            techName: employeeName,
            workType: entry.workType ?? "clock",
            isDeleted: Boolean(entry.isDeleted),
          },
        ],
      },
    });

    toast.success(t("detailSaveSuccess"));
  };

  const handleDeleteEntry = async (entry: AttendanceDetailRecord) => {
    if (!employeeId || !employeeName || !entry._id) return;
    if (!window.confirm(t("detailDeleteConfirm"))) return;
    await updateEntryMutation.mutateAsync({
      techId: employeeId,
      body: {
        payload: [
          {
            _id: entry._id,
            action: entry.action ?? null,
            duration: "",
            end: toLegacyDateTime(entry.end),
            start: toLegacyDateTime(entry.start),
            ro: entry.ro ?? "",
            service: entry.service ?? "",
            technician: employeeName,
            techName: employeeName,
            workType: entry.workType ?? "clock",
            isDeleted: true,
          },
        ],
      },
    });
    toast.success(t("detailDeleteSuccess"));
  };

  const handleAddEntry = async (values: {
    date: string;
    startTime: string;
    endTime: string;
    entryType: "clock" | "service";
    orderId?: string;
    serviceId?: string;
  }) => {
    if (!employeeId || !employeeName) return;
    if (values.entryType === "service" && (!values.orderId || !values.serviceId)) {
      toast.error(t("detailValidationServiceSelection"));
      return;
    }

    const selectedOrder = (techServicesQuery.data ?? []).find((item) => item._id === values.orderId);
    const selectedService = selectedOrder?.services?.find(
      (service) => service.serviceId === values.serviceId
    );

    const overlap = await overlapMutation.mutateAsync({
      techId: employeeId,
      startDate: values.date,
      endDate: values.date,
      startTime: values.startTime,
      endTime: values.endTime,
      action: values.entryType,
    });

    if (
      overlap.startTimeOverLap ||
      overlap.endTimeOverLap ||
      overlap.clockInDetected ||
      overlap.clockOutDetected
    ) {
      toast.error(t("detailOverlapDetected"));
      return;
    }

    await addEntryMutation.mutateAsync({
      techId: employeeId,
      isClockIn: values.entryType === "clock",
      startDate: values.date,
      endDate: values.date,
      startTime: values.startTime,
      endTime: values.endTime,
      techName: employeeName,
      orderId: values.orderId,
      orderCode: selectedOrder?.code,
      serviceId: values.serviceId,
      serviceTitle: selectedService?.title ?? values.serviceId,
    });
    toast.success(t("detailAddSuccess"));
    setShowAddForm(false);
  };

  const handleExportCsv = () => {
    if (!filteredRows.length) return;
    const headers = [t("detailColType"), t("detailColStart"), t("detailColEnd"), t("detailColDuration"), t("detailColOrderService")];
    const rowsCsv = filteredRows.map((item) => [
      (item.splitField ?? item.workType ?? "").toString(),
      formatForCsv(item.start),
      formatForCsv(item.end),
      typeof item.duration === "number" ? String(item.duration) : "",
      [item.ro ? `RO#${item.ro}` : "", item.service ?? ""].filter(Boolean).join(" "),
    ]);
    const csv = [headers, ...rowsCsv]
      .map((line) => line.map(escapeCsv).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `attendance-drilldown-${employeeName ?? "employee"}-${effectiveStartDate}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const statsLoading = statsQuery.isLoading;
  const listLoading = activeListQuery.isLoading || deletedListQuery.isLoading;
  const saving = updateEntryMutation.isPending || addEntryMutation.isPending || overlapMutation.isPending;
  const statsError = statsQuery.error || activeListQuery.error || deletedListQuery.error;

  return (
    <EntityManagementFlyout
      open={open}
      onClose={onClose}
      titleId="attendance-detail-flyout-title"
      title={t("detailTitle", { name: employeeName ?? t("unknownEmployee") })}
      description={t("detailSubtitle", { start: effectiveStartDate, end: effectiveEndDate })}
      headerActions={
        <button
          type="button"
          onClick={onClose}
          className="rounded-md px-2 py-1 text-sm text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          {t("detailClose")}
        </button>
      }
    >
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-4">
          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {statsLoading ? (
              <>
                <KpiMetricSkeleton />
                <KpiMetricSkeleton />
                <KpiMetricSkeleton />
                <KpiMetricSkeleton />
              </>
            ) : (
              <>
                <KpiMetric label={t("detailKpiWorked")} value={formatHours(statsQuery.data?.totalHoursWorked ?? 0)} />
                <KpiMetric label={t("detailKpiClocked")} value={formatHours(statsQuery.data?.totalHoursClocked ?? 0)} />
                <KpiMetric label={t("detailKpiIdle")} value={formatHours(statsQuery.data?.idleTime ?? 0)} />
                <KpiMetric label={t("detailKpiRole")} value={employeeRole ?? "—"} />
              </>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className={tabButtonClass(tab === "active")}
                  onClick={() => setTab("active")}
                >
                  {t("detailTabActive")}
                </button>
                <button
                  type="button"
                  className={tabButtonClass(tab === "deleted")}
                  onClick={() => setTab("deleted")}
                >
                  {t("detailTabDeleted")}
                </button>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={filterMode}
                  onChange={(event) => setFilterMode(event.target.value as AttendanceDetailFilterMode)}
                  className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="all">{t("detailFilterAll")}</option>
                  <option value="clock">{t("detailFilterClockOnly")}</option>
                  <option value="service">{t("detailFilterServiceOnly")}</option>
                </select>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="rounded-md border border-slate-300 px-2 py-1.5 text-sm text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {t("detailExportCsv")}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm((value) => !value)}
                  className="rounded-md bg-teal-700 px-2 py-1.5 text-sm font-medium text-white hover:bg-teal-600"
                >
                  {showAddForm ? t("detailCancelAdd") : t("detailAddEntry")}
                </button>
              </div>
            </div>

            {showAddForm ? (
              <div className="mb-3">
                <AttendanceAddEntryForm
                  defaultDate={effectiveStartDate}
                  services={techServicesQuery.data ?? []}
                  existingEntries={activeListQuery.data?.records ?? []}
                  isSaving={saving}
                  onCancel={() => setShowAddForm(false)}
                  onSubmit={handleAddEntry}
                />
              </div>
            ) : null}

            {statsError ? (
              <p className="text-sm text-red-600 dark:text-red-300">
                {t("error", { message: toError(statsError)?.message ?? "Unknown error" })}
              </p>
            ) : listLoading ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">{t("loading")}</p>
            ) : filteredRows.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">{t("detailEmpty")}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700">
                      <th className="py-2 pr-2 font-medium text-slate-600 dark:text-slate-300">{t("detailColType")}</th>
                      <th className="py-2 pr-2 font-medium text-slate-600 dark:text-slate-300">{t("detailColStart")}</th>
                      <th className="py-2 pr-2 font-medium text-slate-600 dark:text-slate-300">{t("detailColEnd")}</th>
                      <th className="py-2 pr-2 font-medium text-slate-600 dark:text-slate-300">{t("detailColDuration")}</th>
                      <th className="py-2 pr-2 font-medium text-slate-600 dark:text-slate-300">{t("detailColOrderService")}</th>
                      <th className="py-2 text-right font-medium text-slate-600 dark:text-slate-300">{t("detailColActions")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRows.map((entry) => (
                      <AttendanceTimeEntryRow
                        key={`${entry._id}-${entry.start}-${entry.end}`}
                        entry={entry}
                        isSaving={saving}
                        onSave={handleSaveEntry}
                        onDelete={handleDeleteEntry}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>
    </EntityManagementFlyout>
  );
};

function tabButtonClass(active: boolean): string {
  return [
    "rounded-md px-2 py-1.5 text-sm transition-colors",
    active
      ? "bg-teal-700 text-white"
      : "border border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800",
  ].join(" ");
}

function toLegacyDateTime(value: string | undefined): string {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");
  const hour = String(parsed.getHours()).padStart(2, "0");
  const minute = String(parsed.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day} ${hour}:${minute}`;
}

function toLocalDate(value: string): string {
  const parsed = new Date(value);
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function toLocalTime(value: string): string {
  const parsed = new Date(value);
  const hour = String(parsed.getHours()).padStart(2, "0");
  const minute = String(parsed.getMinutes()).padStart(2, "0");
  return `${hour}:${minute}`;
}

function applyLocalTime(baseIso: string, hhmm: string): string | null {
  const [hour, minute] = hhmm.split(":");
  if (!hour || !minute) return null;
  const base = new Date(baseIso);
  if (Number.isNaN(base.getTime())) return null;
  base.setHours(Number(hour), Number(minute), 0, 0);
  return base.toISOString();
}

function formatHours(value: number): string {
  return `${Math.round(value * 100) / 100}h`;
}

function formatForCsv(value: string | undefined): string {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString();
}

function escapeCsv(value: string): string {
  if (value.includes(",") || value.includes("\"") || value.includes("\n")) {
    return `"${value.replace(/"/g, "\"\"")}"`;
  }
  return value;
}
