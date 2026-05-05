"use client";

import { format, parseISO } from "date-fns";
import { Loader2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import type { AppointmentRequest } from "@/features/calendar/types";

interface DeclineAppointmentRequestDialogProps {
  request: AppointmentRequest;
  companyId: string | null;
  shopId: string | null;
  onClose: () => void;
  onConfirm: (params: {
    declineReason: string;
    cancellationText: string;
    isEmail: boolean;
    isSms: boolean;
  }) => Promise<void> | void;
}

export const DeclineAppointmentRequestDialog = ({
  request,
  companyId,
  shopId,
  onClose,
  onConfirm,
}: DeclineAppointmentRequestDialogProps) => {
  const t = useTranslations("calendar");
  const [declineReason, setDeclineReason] = useState("");
  const [cancellationText, setCancellationText] = useState("");
  const [isEmail, setIsEmail] = useState(true);
  const [isSms, setIsSms] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const templateQuery = {
    data: {
      contents:
        "We're sorry, we are unable to accommodate your appointment request at this time. Please call us to discuss alternative options.",
    },
    isLoading: false,
    isError: false,
  };

  useEffect(() => {
    if (!templateQuery.data?.contents) return;
    setCancellationText((prev) =>
      prev.trim().length > 0 ? prev : templateQuery.data?.contents ?? ""
    );
  }, [templateQuery.data?.contents]);

  const handleConfirm = async () => {
    if (!declineReason.trim() || !cancellationText.trim()) return;
    if (!isEmail && !isSms) return;
    setIsSubmitting(true);
    try {
      await onConfirm({
        declineReason: declineReason.trim(),
        cancellationText: cancellationText.trim(),
        isEmail,
        isSms,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[10010] flex items-center justify-center bg-black/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="decline-request-title"
        className="w-full max-w-2xl rounded-xl border border-slate-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-900"
      >
        <div className="flex items-start justify-between border-b border-slate-200 px-5 py-4 dark:border-gray-700">
          <div>
            <h2 id="decline-request-title" className="text-base font-semibold text-slate-900 dark:text-gray-100">
              {t("declineDialogTitle")}
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-gray-400">
              {request.customer.firstName} {request.customer.lastName} •{" "}
              {format(parseISO(request.startDateTime), "MMM d, yyyy h:mm a")}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-slate-500 transition-colors hover:bg-slate-100 dark:text-gray-400 dark:hover:bg-gray-800"
            aria-label={t("close")}
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="space-y-4 px-5 py-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-gray-300">
              {t("declineReasonLabel")}
            </label>
            <input
              value={declineReason}
              onChange={(event) => setDeclineReason(event.target.value)}
              placeholder={t("declineReasonPlaceholder")}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 shadow-xs outline-none transition focus:border-teal-700 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-gray-300">
              {t("declineMessageLabel")}
            </label>
            <textarea
              value={cancellationText}
              onChange={(event) => setCancellationText(event.target.value)}
              rows={6}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 shadow-xs outline-none transition focus:border-teal-700 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
            />
            {templateQuery.isLoading ? (
              <p className="mt-1 text-xs text-slate-500 dark:text-gray-400">
                {t("declineTemplateLoading")}
              </p>
            ) : null}
            {templateQuery.isError ? (
              <p className="mt-1 text-xs text-red-700 dark:text-red-300">
                {t("declineTemplateLoadError")}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-4">
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-gray-200">
              <input
                type="checkbox"
                checked={isEmail}
                onChange={(event) => setIsEmail(event.target.checked)}
              />
              {t("declineNotifyEmail")}
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-gray-200">
              <input
                type="checkbox"
                checked={isSms}
                onChange={(event) => setIsSms(event.target.checked)}
              />
              {t("declineNotifySms")}
            </label>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-4 dark:border-gray-700">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700"
          >
            {t("cancel")}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={
              isSubmitting ||
              !declineReason.trim() ||
              !cancellationText.trim() ||
              (!isEmail && !isSms)
            }
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-red-700 bg-red-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-800 disabled:opacity-50"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {t("declineConfirmAction")}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
