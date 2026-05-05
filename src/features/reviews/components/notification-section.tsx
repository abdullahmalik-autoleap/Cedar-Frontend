"use client"; // Client: interactive toggles and edit state

import { Bell, Mail, MessageSquare, Pencil, Phone } from "lucide-react";
import type { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";

// ── Types ─────────────────────────────────────────────

interface NotificationSectionProps {
  isEmail: boolean;
  onToggleEmail: () => void;
  isSMS: boolean;
  onToggleSms: () => void;
  editingNotification: boolean;
  onStartEditing: () => void;
  onStopEditing: () => void;
  editEmail: string;
  onEditEmailChange: (value: string) => void;
  editPhone: string;
  onEditPhoneChange: (value: string) => void;
  emailContact: string;
  phoneContact: string;
  t: ReturnType<typeof useTranslations<"reviews">>;
}

// ── Component ─────────────────────────────────────────

export const NotificationSection = ({
  isEmail,
  onToggleEmail,
  isSMS,
  onToggleSms,
  editingNotification,
  onStartEditing,
  onStopEditing,
  editEmail,
  onEditEmailChange,
  editPhone,
  onEditPhoneChange,
  emailContact,
  phoneContact,
  t,
}: NotificationSectionProps) => {
  return (
    <>
      {/* Email / SMS channel toggles */}
      <div className="flex gap-3 px-5 py-4">
        <button
          type="button"
          onClick={onToggleEmail}
          className={cn(
            "flex flex-1 items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
            isEmail
              ? "border-teal-300 bg-teal-50 text-teal-800 dark:border-teal-700 dark:bg-teal-950/30 dark:text-teal-300"
              : "border-slate-200 bg-white text-slate-600 dark:border-[#243044] dark:bg-[#0C1222] dark:text-slate-400"
          )}
        >
          <Mail className="h-4 w-4" strokeWidth={1.5} />
          {t("sendRequestEmailToggle")}
          <div className={cn("h-4 w-4 rounded border-2 transition-colors", isEmail ? "border-teal-500 bg-teal-500" : "border-slate-300 bg-white dark:border-[#243044] dark:bg-[#111827]")}>
            {isEmail && <span className="block h-full w-full scale-50 rounded-sm bg-white" />}
          </div>
        </button>
        <button
          type="button"
          onClick={onToggleSms}
          className={cn(
            "flex flex-1 items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
            isSMS
              ? "border-teal-300 bg-teal-50 text-teal-800 dark:border-teal-700 dark:bg-teal-950/30 dark:text-teal-300"
              : "border-slate-200 bg-white text-slate-600 dark:border-[#243044] dark:bg-[#0C1222] dark:text-slate-400"
          )}
        >
          <MessageSquare className="h-4 w-4" strokeWidth={1.5} />
          {t("sendRequestSmsToggle")}
          <div className={cn("h-4 w-4 rounded border-2 transition-colors", isSMS ? "border-teal-500 bg-teal-500" : "border-slate-300 bg-white dark:border-[#243044] dark:bg-[#111827]")}>
            {isSMS && <span className="block h-full w-full scale-50 rounded-sm bg-white" />}
          </div>
        </button>
      </div>

      {/* Notification contacts */}
      <div className="px-5 py-4">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-slate-700 dark:text-slate-300" strokeWidth={1.5} />
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{t("sendRequestNotificationTitle")}</span>
          </div>
          {!editingNotification ? (
            <button
              type="button"
              aria-label={t("sendRequestEditContacts")}
              onClick={onStartEditing}
              className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-teal-600 dark:hover:bg-[#1A2234] dark:hover:text-teal-400"
            >
              <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          ) : (
            <button
              type="button"
              onClick={onStopEditing}
              className="text-xs font-medium text-teal-600 hover:text-teal-700 dark:text-teal-400"
            >
              {t("sendRequestDone")}
            </button>
          )}
        </div>
        {editingNotification ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" strokeWidth={1.5} />
              <input
                type="email"
                value={editEmail}
                onChange={(e) => onEditEmailChange(e.target.value)}
                placeholder={t("sendRequestEmailPlaceholder")}
                className="h-8 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#243044] dark:bg-[#111827] dark:text-slate-100"
              />
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" strokeWidth={1.5} />
              <input
                type="tel"
                value={editPhone}
                onChange={(e) => onEditPhoneChange(e.target.value)}
                placeholder={t("sendRequestPhonePlaceholder")}
                className="h-8 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#243044] dark:bg-[#111827] dark:text-slate-100"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
              <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" strokeWidth={1.5} />
              <span className="truncate">{emailContact}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
              <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" strokeWidth={1.5} />
              <span>{phoneContact}</span>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
