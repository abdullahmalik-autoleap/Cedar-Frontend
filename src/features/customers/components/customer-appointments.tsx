"use client";



import { Button } from "@/shared/components/ui/button";
import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { format, parseISO } from "date-fns";
import { ScrollableTable } from "@/shared/components/ui/scrollable-table";
import type { CustomerAppointmentListItem } from "../types";

interface CustomerAppointmentsProps {
  items: CustomerAppointmentListItem[];
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
}

export function CustomerAppointments({
  items,
  loading,
  error,
  onRetry,
}: CustomerAppointmentsProps) {
  const t = useTranslations("customerDetail");

  const sorted = useMemo(
    () =>
      [...items].sort((a, b) => {
        const da = a.startDateTime ? parseISO(a.startDateTime).getTime() : 0;
        const db = b.startDateTime ? parseISO(b.startDateTime).getTime() : 0;
        return db - da;
      }),
    [items]
  );

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
        <p>{t("appointmentsLoadError")}</p>
        {onRetry ? (
          <Button type="button" variant="primary" size="sm" className="mt-2" onClick={onRetry}>{t("retry")}</Button>
        ) : null}
      </div>
    );
  }

  if (loading && items.length === 0) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-10 animate-pulse rounded-lg bg-slate-100 dark:bg-gray-800/80"
          />
        ))}
      </div>
    );
  }

  if (sorted.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
        {t("appointmentsEmpty")}
      </p>
    );
  }

  return (
    <ScrollableTable loading={loading}>
      <table className="w-full min-w-[560px] border-collapse text-sm">
        <thead className="sticky top-0 z-10">
          <tr className="border-b border-gray-200 bg-slate-50 text-left text-xs dark:border-gray-700 dark:bg-gray-800/80">
            <th className="w-10 px-3 py-2 font-semibold text-gray-700 dark:text-gray-200">
              {" "}
            </th>
            <th className="px-3 py-2 font-semibold text-gray-700 dark:text-gray-200">
              {t("colDate")}
            </th>
            <th className="px-3 py-2 font-semibold text-gray-700 dark:text-gray-200">
              {t("colTime")}
            </th>
            <th className="px-3 py-2 font-semibold text-gray-700 dark:text-gray-200">
              {t("colVehicle")}
            </th>
            <th className="px-3 py-2 font-semibold text-gray-700 dark:text-gray-200">
              {t("appointmentStatus")}
            </th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((a) => {
            const start = a.startDateTime ? parseISO(a.startDateTime) : null;
            return (
              <tr
                key={a._id}
                className="border-b border-gray-100 dark:border-gray-800"
              >
                <td className="px-3 py-2 align-middle">
                  <span
                    className="inline-block h-3 w-3 rounded-full ring-2 ring-white dark:ring-gray-900"
                    style={{ backgroundColor: a.color || "#64748b" }}
                    title={a.title}
                  />
                </td>
                <td className="px-3 py-2 font-mono text-xs text-gray-900 dark:text-gray-100">
                  {start ? format(start, "MMM d, yyyy") : "—"}
                </td>
                <td className="px-3 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">
                  {start ? format(start, "HH:mm") : a.start || "—"}
                </td>
                <td className="max-w-[220px] truncate px-3 py-2 text-gray-800 dark:text-gray-200">
                  {a.vehicle?.name || "—"}
                </td>
                <td className="px-3 py-2 capitalize text-gray-800 dark:text-gray-200">
                  {a.status || "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </ScrollableTable>
  );
}
