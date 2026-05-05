"use client"; // Client: scroll behavior and load older interaction

// ── Imports ──────────────────────────────────────────
import { useLocale, useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";

import type { ChatMessage } from "../types";

import { formatDayDivider } from "../lib/formatters";
import { MessageBubble } from "./message-bubble";

interface MessageListProps {
  isLoading: boolean;
  isRetrying: boolean;
  messages: ChatMessage[];
  onLoadOlder: (() => void) | null;
  onRetryMessage: (message: ChatMessage) => void;
}

export const MessageList = ({
  isLoading,
  isRetrying,
  messages,
  onLoadOlder,
  onRetryMessage,
}: MessageListProps) => {
  const locale = useLocale();
  const t = useTranslations("messaging");

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className={cn("flex", index % 2 === 0 ? "justify-end" : "justify-start")}
          >
            <div
              className={cn(
                "h-10 animate-pulse rounded-2xl bg-slate-100 dark:bg-navy-700",
                index % 2 === 0 ? "w-48" : "w-64"
              )}
            />
          </div>
        ))}
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center text-center">
        <p className="text-sm text-slate-400 dark:text-slate-500">{t("threadNoMessages")}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {onLoadOlder ? (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={onLoadOlder}
            className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-navy-600 dark:bg-navy-800 dark:text-slate-300 dark:hover:bg-navy-700"
          >
            {t("loadOlder")}
          </button>
        </div>
      ) : null}

      {messages.map((message, index) => {
        const previousMessage = index > 0 ? messages[index - 1] : null;
        const showDayDivider =
          previousMessage == null ||
          new Date(previousMessage.createdAt).toDateString() !==
            new Date(message.createdAt).toDateString();

        return (
          <div key={message._id}>
            {showDayDivider ? (
              <div className="mb-2 flex justify-center">
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500 dark:bg-navy-600 dark:text-slate-400">
                  {formatDayDivider(message.createdAt, locale)}
                </span>
              </div>
            ) : null}
            <MessageBubble
              isRetrying={isRetrying}
              message={message}
              onRetry={onRetryMessage}
            />
          </div>
        );
      })}
    </div>
  );
};
