"use client"; // Client: interactive selection + hover state

// ── Imports ──────────────────────────────────────────
import { useLocale, useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";

import type { ChatConversation } from "../types";

import { getAvatarColor, getInitials } from "../lib/avatar";
import { formatMessageTime, formatPhone } from "../lib/formatters";

// ── Types ────────────────────────────────────────────

interface ConversationRowProps {
  contactCount: number;
  isBulkSelectMode: boolean;
  isChecked: boolean;
  conversation: ChatConversation;
  isSelected: boolean;
  unreadCount: number;
  onSelect: (conversation: ChatConversation) => void;
  onToggleSelect: (conversationId: string) => void;
}

// ── Component ────────────────────────────────────────

export const ConversationRow = ({
  contactCount,
  isBulkSelectMode,
  isChecked,
  conversation,
  isSelected,
  unreadCount,
  onSelect,
  onToggleSelect,
}: ConversationRowProps) => {
  const t = useTranslations("messaging");
  const locale = useLocale();
  const { customer, lastChatMessageText, lastChatMessageDate, isContactClosed } = conversation;
  const isUnread = unreadCount > 0;

  const preview = lastChatMessageText
    ? lastChatMessageText.replace(/\n/g, " ").slice(0, 80)
    : t("rowNoMessagesYet");

  const timestamp = lastChatMessageDate ? formatMessageTime(lastChatMessageDate, locale) : null;

  const rowContent = (
    <>
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
            getAvatarColor(customer.customerId || customer.fullName)
          )}
        >
          {getInitials(customer.fullName)}
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <span
              className={cn(
                "truncate text-sm font-semibold text-slate-900 dark:text-slate-100",
                isUnread && "font-bold",
              )}
            >
              {customer.fullName}
            </span>
            <div className="flex items-center gap-1.5">
              {isUnread ? (
                <span className="inline-flex h-2.5 w-2.5 shrink-0 rounded-full bg-teal-600" />
              ) : null}
              {timestamp ? (
                <span className="shrink-0 text-xs text-slate-400 dark:text-slate-500">
                  {timestamp}
                </span>
              ) : null}
            </div>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <span className="truncate text-xs text-slate-500 dark:text-slate-400">
              {formatPhone(conversation.contact)}
            </span>
            {customer.isFleetCustomer ? (
              <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
                {t("rowFleet")}
              </span>
            ) : null}
            {contactCount > 1 ? (
              <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-navy-600 dark:text-slate-300">
                {t("rowNumbers", { count: contactCount })}
              </span>
            ) : null}
            {isUnread ? (
              <span className="brand-neutral rounded-full bg-teal-100 px-1.5 py-0.5 text-xs font-semibold text-teal-700 dark:bg-teal-900/30 dark:text-teal-300">
                {t("rowUnread", { count: unreadCount })}
              </span>
            ) : null}
          </div>

          <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
            {preview}
          </p>

          {isContactClosed && (
            <span className="mt-1 inline-block rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500 dark:bg-navy-600 dark:text-slate-400">
              {t("rowClosed")}
            </span>
          )}
        </div>
      </div>
    </>
  );

  const rowClasses = cn(
    "w-full px-4 py-3 text-left transition-colors",
    "border-b border-slate-200 dark:border-navy-600",
    isSelected
      ? "bg-teal-50 dark:bg-teal-700/15"
      : "hover:bg-slate-50 dark:hover:bg-navy-700",
    isUnread && !isContactClosed && "bg-teal-50/60 dark:bg-teal-700/10"
  );

  if (isBulkSelectMode) {
    return (
      <div className={rowClasses}>
        <div className="flex items-start gap-2">
          <input
            checked={isChecked}
            className="mt-1 h-4 w-4 rounded border-slate-300 text-teal-700"
            onChange={() => onToggleSelect(conversation._id)}
            type="checkbox"
          />
          <button
            type="button"
            className="min-w-0 flex-1 text-left"
            aria-pressed={isChecked}
            onClick={() => onToggleSelect(conversation._id)}
          >
            {rowContent}
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(conversation)}
      className={rowClasses}
      aria-pressed={isSelected}
    >
      {rowContent}
    </button>
  );
};
