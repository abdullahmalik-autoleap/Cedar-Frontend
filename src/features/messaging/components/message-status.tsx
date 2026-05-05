"use client"; // Client: status icon and retry action interactions

// ── Imports ──────────────────────────────────────────
import { AlertCircle, Check, CheckCheck, Loader2, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";

import type { ChatMessageStatus } from "../types";

// ── Types ────────────────────────────────────────────

interface MessageStatusProps {
  isReadByReceiver: boolean;
  isRetrying?: boolean;
  onRetry?: () => void;
  status: ChatMessageStatus;
  /** When true, render just the icon (for inline use inside a message bubble). */
  compact?: boolean;
  /** When true, tune colors to sit on the outbound teal bubble. */
  onBubble?: boolean;
}

// ── Component ────────────────────────────────────────

export const MessageStatus = ({
  isReadByReceiver,
  isRetrying = false,
  onRetry,
  status,
  compact = false,
  onBubble = false,
}: MessageStatusProps) => {
  const t = useTranslations("messaging");

  if (status === "FAILED" || status === "UNDELIVERED") {
    const failColor = onBubble ? "text-red-100" : "text-red-600 dark:text-red-400";
    return (
      <span className={cn("inline-flex items-center gap-1 text-xs", failColor)}>
        <AlertCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
        {compact ? null : <span>{t("statusFailed")}</span>}
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            disabled={isRetrying}
            aria-label={t("retry")}
            className={cn(
              "inline-flex items-center gap-0.5 rounded px-1 py-0.5 text-xs font-semibold",
              onBubble
                ? "text-red-100 hover:bg-white/10"
                : "text-red-700 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-500/10",
              "disabled:cursor-not-allowed disabled:opacity-60"
            )}
          >
            {isRetrying ? (
              <Loader2 className="h-3 w-3 animate-spin" strokeWidth={1.5} />
            ) : (
              <RotateCcw className="h-3 w-3" strokeWidth={1.5} />
            )}
            {compact ? null : t("retry")}
          </button>
        ) : null}
      </span>
    );
  }

  if (status === "SENT_INTERNALLY") {
    const color = onBubble
      ? "text-amber-100"
      : "text-amber-600 dark:text-amber-400";
    return (
      <span className={cn("inline-flex items-center gap-1 text-xs", color)}>
        <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
        {compact ? null : <span>{t("statusSentInternal")}</span>}
      </span>
    );
  }

  if (isReadByReceiver) {
    const color = onBubble
      ? "text-teal-200"
      : "text-teal-600 dark:text-teal-400";
    return (
      <span
        className={cn("inline-flex items-center gap-1 text-xs", color)}
        aria-label={t("statusRead")}
      >
        <CheckCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
        {compact ? null : <span>{t("statusRead")}</span>}
      </span>
    );
  }

  if (status === "DELIVERED") {
    const color = onBubble ? "text-white/80" : "text-slate-500 dark:text-slate-400";
    return (
      <span
        className={cn("inline-flex items-center gap-1 text-xs", color)}
        aria-label={t("statusDelivered")}
      >
        <CheckCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
        {compact ? null : <span>{t("statusDelivered")}</span>}
      </span>
    );
  }

  const color = onBubble ? "text-white/80" : "text-slate-500 dark:text-slate-400";
  return (
    <span
      className={cn("inline-flex items-center gap-1 text-xs", color)}
      aria-label={t("statusSent")}
    >
      <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
      {compact ? null : <span>{t("statusSent")}</span>}
    </span>
  );
};
