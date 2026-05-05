// ── Imports ──────────────────────────────────────────
import { useLocale, useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";

import type { ChatMessage } from "../types";

import { getSenderNameColor } from "../lib/avatar";
import { formatBubbleTime } from "../lib/formatters";
import { MessageStatus } from "./message-status";
import { SystemEventBubble } from "./system-event-bubble";

// ── Types ────────────────────────────────────────────

interface MessageBubbleProps {
  isRetrying?: boolean;
  onRetry?: (message: ChatMessage) => void;
  message: ChatMessage;
}

// ── Component ────────────────────────────────────────

export const MessageBubble = ({
  isRetrying = false,
  onRetry,
  message,
}: MessageBubbleProps) => {
  const locale = useLocale();
  const t = useTranslations("messaging");
  const isOutbound = message.senderRole === "EMPLOYEE";
  const text = message.text ?? "";

  if (message.isStatusMessage) {
    return <SystemEventBubble text={text.trim()} />;
  }

  // Skip empty bubbles — they have no user-facing content
  if (text.trim() === "") return null;

  const timestamp = formatBubbleTime(message.createdAt, locale);

  return (
    <div className={cn("flex", isOutbound ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "flex max-w-[72%] flex-col",
          isOutbound ? "items-end" : "items-start"
        )}
      >
        <div
          className={cn(
            "relative rounded-2xl px-3.5 pt-2 pb-1.5 text-sm leading-relaxed",
            isOutbound
              ? "rounded-tr-sm bg-indigo-100 text-slate-900 dark:bg-indigo-500/20 dark:text-slate-100"
              : "rounded-tl-sm bg-white text-slate-900 shadow-xs ring-1 ring-slate-200 dark:bg-navy-700 dark:text-slate-100 dark:ring-navy-600"
          )}
        >
          {isOutbound ? (
            <p
              className={cn(
                "mb-0.5 text-xs font-semibold",
                message.employee
                  ? getSenderNameColor(
                      message.employee.employeeId || message.employee.fullName
                    )
                  : "text-slate-500 dark:text-slate-400"
              )}
            >
              {message.employee?.fullName ?? t("senderAutomated")}
            </p>
          ) : null}
          <p className="whitespace-pre-wrap break-words">{text}</p>
          <div className="mt-1 flex items-center justify-end gap-1 text-[11px] text-slate-500 dark:text-slate-400">
            <span>{timestamp}</span>
            {isOutbound ? (
              <MessageStatus
                compact
                isReadByReceiver={message.isReadByReciever}
                isRetrying={isRetrying}
                onRetry={onRetry ? () => onRetry(message) : undefined}
                status={message.status}
              />
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};
