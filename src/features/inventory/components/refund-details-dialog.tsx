"use client";

import { useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { z } from "zod";

import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";

import type { InventoryReturnRecord, ReturnRefundFormValues } from "@/features/inventory/types";

// ── Schema ───────────────────────────────────────────

function buildRefundSchema(t: (key: string) => string) {
  return z.object({
    refundedAmount: z
      .number({ error: t("refundValidationAmount") })
      .finite(t("refundValidationAmount"))
      .min(0.01, t("refundValidationAmount")),
    creditNo: z.string().min(1, t("refundValidationCreditNo")),
    refundedDate: z.string().min(1, t("refundValidationDate")),
    notes: z.string().optional(),
  });
}

type RefundFormValues = z.infer<ReturnType<typeof buildRefundSchema>>;

// ── Types ────────────────────────────────────────────

interface RefundDetailsDialogProps {
  open: boolean;
  record: InventoryReturnRecord | null;
  defaultRefundedAmount: number;
  onClose: () => void;
  onSubmitRefund: (record: InventoryReturnRecord, values: ReturnRefundFormValues) => void;
  isSubmitting: boolean;
}

// ── Helpers ──────────────────────────────────────────

function todayIsoDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// ── Component ────────────────────────────────────────

export const RefundDetailsDialog = ({
  open,
  record,
  defaultRefundedAmount,
  onClose,
  onSubmitRefund,
  isSubmitting,
}: RefundDetailsDialogProps) => {
  const t = useTranslations("inventory");
  const schema = useMemo(() => buildRefundSchema(t), [t]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RefundFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      refundedAmount: defaultRefundedAmount,
      creditNo: "",
      refundedDate: todayIsoDate(),
      notes: "",
    },
  });

  useEffect(() => {
    if (!open || !record) return;
    reset({
      refundedAmount: defaultRefundedAmount,
      creditNo: "",
      refundedDate: todayIsoDate(),
      notes: "",
    });
  }, [open, record, defaultRefundedAmount, reset]);

  useEffect(() => {
    if (!open) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open, onClose]);

  if (!open || !record) return null;

  const onSubmit = handleSubmit((values) => {
    onSubmitRefund(record, {
      refundedAmount: values.refundedAmount,
      creditNo: values.creditNo,
      refundedDate: values.refundedDate,
      notes: values.notes ?? "",
    });
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6 dark:bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="refund-dialog-title"
    >
      <button
        type="button"
        aria-label={t("refundDialogCloseAria")}
        className="absolute inset-0 cursor-default"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-[#243044] dark:bg-[#111827]">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-[#1A2234]">
          <h2 id="refund-dialog-title" className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t("refundDialogTitle")}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#1A2234] dark:hover:text-slate-200"
            aria-label={t("refundDialogCloseAria")}
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="flex max-h-[85vh] flex-col">
          <div className="space-y-3 overflow-y-auto p-4">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              <span className="font-medium text-slate-800 dark:text-slate-200">{record.title}</span>
            </p>

            <Controller
              name="refundedAmount"
              control={control}
              render={({ field }) => (
                <Input
                  label={t("refundFieldAmount")}
                  type="number"
                  step="0.01"
                  min={0}
                  value={Number.isFinite(field.value) ? String(field.value) : ""}
                  onChange={(e) => {
                    const raw = e.target.value;
                    field.onChange(raw === "" ? Number.NaN : Number.parseFloat(raw));
                  }}
                  errorMessage={errors.refundedAmount?.message}
                />
              )}
            />

            <Controller
              name="creditNo"
              control={control}
              render={({ field }) => (
                <Input
                  label={t("refundFieldCreditNo")}
                  autoComplete="off"
                  {...field}
                  errorMessage={errors.creditNo?.message}
                />
              )}
            />

            <Controller
              name="refundedDate"
              control={control}
              render={({ field }) => (
                <Input
                  label={t("refundFieldDate")}
                  type="date"
                  {...field}
                  errorMessage={errors.refundedDate?.message}
                />
              )}
            />

            <Controller
              name="notes"
              control={control}
              render={({ field }) => (
                <div className="flex flex-col gap-2">
                  <label htmlFor="refund-notes" className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {t("refundFieldNotes")}
                  </label>
                  <textarea
                    id="refund-notes"
                    rows={3}
                    {...field}
                    className="min-h-[80px] w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-base font-medium text-slate-900 shadow-xs outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-200 dark:border-[#243044] dark:bg-[#2D3B52] dark:text-slate-100 dark:focus:border-teal-600 dark:focus:ring-teal-900/40"
                  />
                </div>
              )}
            />
          </div>

          <div className="flex shrink-0 justify-end gap-2 border-t border-slate-200 px-4 py-3 dark:border-[#1A2234]">
            <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
              {t("refundDialogCancel")}
            </Button>
            <Button type="submit" variant="primary" disabled={isSubmitting}>
              {isSubmitting ? t("refundDialogSaving") : t("refundDialogSubmit")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
