"use client"; // Client: interactive reminder toggles and expandable editors

import { Mail, Pencil, Phone } from "lucide-react";
import type { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";

import type { ReminderState } from "@/features/reviews/lib/review-request-helpers";

// ── Types ─────────────────────────────────────────────

interface ReminderSectionProps {
  reminderEnabled: boolean;
  onToggleReminder: () => void;
  reminderSameContacts: boolean;
  onToggleSameContacts: (checked: boolean) => void;
  reminders: ReminderState[];
  onUpdateReminder: (idx: number, patch: Partial<ReminderState>) => void;
  onExpandAll: () => void;
  emailContact: string;
  phoneContact: string;
  t: ReturnType<typeof useTranslations<"reviews">>;
}

// ── Component ─────────────────────────────────────────

export const ReminderSection = ({
  reminderEnabled,
  onToggleReminder,
  reminderSameContacts,
  onToggleSameContacts,
  reminders,
  onUpdateReminder,
  onExpandAll,
  emailContact,
  phoneContact,
  t,
}: ReminderSectionProps) => {
  return (
    <div className="px-5 py-4">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{t("sendRequestReminderTitle")}</span>
        </div>
        <div className="flex items-center gap-2">
          {reminderEnabled && (
            <button
              type="button"
              aria-label={t("sendRequestEditReminders")}
              onClick={onExpandAll}
              className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-teal-600 dark:hover:bg-[#1A2234] dark:hover:text-teal-400"
            >
              <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          )}
          <button
            type="button"
            role="switch"
            aria-checked={reminderEnabled}
            onClick={onToggleReminder}
            className={cn(
              "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-1",
              reminderEnabled ? "bg-teal-500" : "bg-slate-300 dark:bg-[#243044]"
            )}
          >
            <span
              className={cn(
                "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform",
                reminderEnabled ? "translate-x-4" : "translate-x-0"
              )}
            />
          </button>
        </div>
      </div>

      {reminderEnabled && (
        <>
          <label className="mb-3 flex cursor-pointer items-start gap-2 text-xs text-slate-600 dark:text-slate-400">
            <input
              type="checkbox"
              checked={reminderSameContacts}
              onChange={(e) => onToggleSameContacts(e.target.checked)}
              className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
            />
            {t("sendRequestReminderSameContacts")}
          </label>

          <div className="mb-4 space-y-1">
            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
              <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" strokeWidth={1.5} />
              <span className="truncate">{emailContact}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
              <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" strokeWidth={1.5} />
              <span>{phoneContact}</span>
            </div>
          </div>

          {reminders.map((reminder, idx) => (
            <div key={idx} className="mb-3 rounded-lg border border-slate-100 dark:border-[#243044]">
              <div className="flex w-full items-center justify-between px-3 py-2.5 text-sm">
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  {idx === 0 ? t("sendRequestReminder1") : t("sendRequestReminder2")}
                </span>
              </div>

              <div className="border-t border-slate-100 px-3 py-1.5 dark:border-[#243044]">
                <span className="text-xs text-slate-500">
                  {reminder.day === 1 ? t("sendRequestReminderNextDay") : t("sendRequestReminderDays", { count: reminder.day })}
                </span>
              </div>

              {reminder.expanded && (
                <div className="border-t border-slate-100 px-3 py-3 dark:border-[#243044]">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        {t("sendRequestReminderTime")}
                      </label>
                      <input
                        type="time"
                        value={reminder.time ? reminder.time.slice(11, 16) : ""}
                        onChange={(e) => {
                          const now = new Date();
                          const localDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
                          onUpdateReminder(idx, { time: `${localDate}T${e.target.value}:00.000Z` });
                        }}
                        className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 text-sm focus:border-teal-500 focus:outline-none dark:border-[#243044] dark:bg-[#111827] dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        {t("sendRequestReminderDay")}
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={reminder.day}
                        onChange={(e) => onUpdateReminder(idx, { day: Number(e.target.value) })}
                        className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 text-sm focus:border-teal-500 focus:outline-none dark:border-[#243044] dark:bg-[#111827] dark:text-slate-100"
                      />
                    </div>
                  </div>
                  <textarea
                    value={reminder.message}
                    onChange={(e) => onUpdateReminder(idx, { message: e.target.value })}
                    rows={4}
                    className="mt-3 w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none dark:border-[#243044] dark:bg-[#111827] dark:text-slate-100"
                  />
                </div>
              )}
            </div>
          ))}
        </>
      )}
    </div>
  );
};
