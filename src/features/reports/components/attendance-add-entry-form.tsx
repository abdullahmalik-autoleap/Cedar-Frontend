"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import type { AttendanceDetailRecord, AttendanceDetailTechOrderServices } from "../types/api-report-types";
import { Button } from "@/shared/components/ui/button";

const attendanceAddEntrySchema = z
  .object({
    date: z.string().min(1),
    startTime: z.string().min(1),
    endTime: z.string().min(1),
    entryType: z.enum(["clock", "service"]),
    orderId: z.string().optional(),
    serviceId: z.string().optional(),
  })
  .refine((value) => value.startTime < value.endTime, {
    message: "endAfterStart",
    path: ["endTime"],
  })
  .refine((value) => (value.entryType === "service" ? Boolean(value.orderId) : true), {
    message: "serviceRequiresOrder",
    path: ["orderId"],
  })
  .refine((value) => (value.entryType === "service" ? Boolean(value.serviceId) : true), {
    message: "serviceRequiresService",
    path: ["serviceId"],
  });

type AttendanceAddEntryFormValues = z.infer<typeof attendanceAddEntrySchema>;

interface AttendanceAddEntryFormProps {
  defaultDate: string;
  services: AttendanceDetailTechOrderServices[];
  existingEntries: AttendanceDetailRecord[];
  isSaving: boolean;
  onCancel: () => void;
  onSubmit: (values: AttendanceAddEntryFormValues) => Promise<void> | void;
}

export const AttendanceAddEntryForm = ({
  defaultDate,
  services,
  existingEntries,
  isSaving,
  onCancel,
  onSubmit,
}: AttendanceAddEntryFormProps) => {
  const t = useTranslations("reports.attendance");

  const form = useForm<AttendanceAddEntryFormValues>({
    resolver: zodResolver(attendanceAddEntrySchema),
    defaultValues: {
      date: defaultDate,
      startTime: "08:00",
      endTime: "17:00",
      entryType: "clock",
      orderId: "",
      serviceId: "",
    },
  });

  const selectedEntryType = form.watch("entryType");
  const selectedOrderId = form.watch("orderId");
  const selectedDate = form.watch("date");

  const selectedOrderServices = useMemo(
    () => services.find((item) => item._id === selectedOrderId)?.services ?? [],
    [selectedOrderId, services]
  );

  const dayEntries = useMemo(
    () => existingEntries.filter((entry) => toIsoDay(entry.start) === selectedDate),
    [existingEntries, selectedDate]
  );

  const dayClockEntries = useMemo(
    () => dayEntries.filter((entry) => (entry.workType ?? "").toLowerCase() === "clock"),
    [dayEntries]
  );

  const dayServiceEntries = useMemo(
    () => dayEntries.filter((entry) => (entry.workType ?? "").toLowerCase() !== "clock"),
    [dayEntries]
  );

  return (
    <form
      className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/40"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);
        form.reset({
          date: defaultDate,
          startTime: values.startTime,
          endTime: values.endTime,
          entryType: values.entryType,
          orderId: values.orderId,
          serviceId: values.serviceId,
        });
      })}
    >
      <div className="grid gap-2 md:grid-cols-6">
        <label className="flex flex-col gap-1 text-xs font-medium text-slate-600 dark:text-slate-300">
          {t("detailAddDate")}
          <input
            type="date"
            {...form.register("date")}
            disabled={isSaving}
            className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-slate-600 dark:text-slate-300">
          {t("detailAddStart")}
          <input
            type="time"
            {...form.register("startTime")}
            disabled={isSaving}
            className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-slate-600 dark:text-slate-300">
          {t("detailAddEnd")}
          <input
            type="time"
            {...form.register("endTime")}
            disabled={isSaving}
            className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-slate-600 dark:text-slate-300">
          {t("detailAddType")}
          <select
            {...form.register("entryType")}
            disabled={isSaving}
            className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="clock">{t("detailEntryTypeClock")}</option>
            <option value="service">{t("detailEntryTypeService")}</option>
          </select>
        </label>
        {selectedEntryType === "service" ? (
          <>
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-600 dark:text-slate-300">
              {t("detailAddOrder")}
              <select
                {...form.register("orderId")}
                disabled={isSaving}
                className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="">{t("detailSelectOrder")}</option>
                {services.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.code ?? item._id}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-600 dark:text-slate-300">
              {t("detailAddService")}
              <select
                {...form.register("serviceId")}
                disabled={isSaving || !selectedOrderId}
                className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="">{t("detailSelectService")}</option>
                {selectedOrderServices.map((service) => (
                  <option key={service.serviceId} value={service.serviceId}>
                    {service.title ?? service.serviceId}
                  </option>
                ))}
              </select>
            </label>
          </>
        ) : (
          <div className="md:col-span-2" />
        )}
      </div>

      {form.formState.errors.endTime ? (
        <p className="mt-2 text-xs text-red-600 dark:text-red-400">
          {t("detailValidationEndAfterStart")}
        </p>
      ) : null}
      {form.formState.errors.orderId || form.formState.errors.serviceId ? (
        <p className="mt-2 text-xs text-red-600 dark:text-red-400">
          {t("detailValidationServiceSelection")}
        </p>
      ) : null}

      <div className="mt-3 flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSaving}>
          {t("detailCancel")}
        </Button>
        <Button type="submit" disabled={isSaving}>
          {t("detailSave")}
        </Button>
      </div>

      <div className="mt-4 rounded-md border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {t("detailDatePreviewTitle", { date: selectedDate })}
        </p>
        <div className="mt-2 grid gap-3 md:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
              {t("detailDatePreviewClocked")}
            </p>
            {dayClockEntries.length ? (
              <ul className="mt-1 space-y-1">
                {dayClockEntries.map((entry, index) => (
                  <li
                    key={`${entry._id ?? "clock"}-${entry.start ?? "no-start"}-${entry.end ?? "no-end"}-${index}`}
                    className="text-xs text-slate-600 dark:text-slate-300"
                  >
                    {formatEntryRange(entry.start, entry.end)} - {entry.order ?? t("detailEntryTypeClock")}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {t("detailDatePreviewNone")}
              </p>
            )}
          </div>
          <div>
            <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
              {t("detailDatePreviewService")}
            </p>
            {dayServiceEntries.length ? (
              <ul className="mt-1 space-y-1">
                {dayServiceEntries.map((entry, index) => (
                  <li
                    key={`${entry._id ?? "service"}-${entry.start ?? "no-start"}-${entry.end ?? "no-end"}-${index}`}
                    className="text-xs text-slate-600 dark:text-slate-300"
                  >
                    {formatEntryRange(entry.start, entry.end)} -{" "}
                    {[entry.ro ? `RO#${entry.ro}` : "", entry.service ?? ""].filter(Boolean).join(" ")}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {t("detailDatePreviewNone")}
              </p>
            )}
          </div>
        </div>
      </div>
    </form>
  );
};

function toIsoDay(value: string | undefined): string | null {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatEntryRange(start: string | undefined, end: string | undefined): string {
  return `${formatTime(start)} - ${formatTime(end)}`;
}

function formatTime(value: string | undefined): string {
  if (!value) return "--:--";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "--:--";
  const hour = String(parsed.getHours()).padStart(2, "0");
  const minute = String(parsed.getMinutes()).padStart(2, "0");
  return `${hour}:${minute}`;
}
