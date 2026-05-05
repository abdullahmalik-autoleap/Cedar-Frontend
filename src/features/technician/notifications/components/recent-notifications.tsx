"use client"; // Client: uses hooks for notification data

import Link from "next/link";
import { Bell, ChevronRight, Flag } from "lucide-react";
import { useTranslations } from "next-intl";

import type { TechNotification } from "../types";
import {
  useTechNotifications,
  useTechUnreadCount,
} from "../hooks/use-tech-notifications";

// ── Helpers ──────────────────────────────────────────

function timeAgo(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(ms / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function isFlag(notif: TechNotification): boolean {
  const t = (notif.title ?? "").toLowerCase();
  return t.includes("flag") || notif.entityType === "flag";
}

// ── Component ────────────────────────────────────────

export const RecentNotifications = () => {
  const t = useTranslations("techHome");
  const { data: notificationsQuery, isLoading } = useTechNotifications();
  const { data: unread } = useTechUnreadCount();

  const notifications = (notificationsQuery?.pages ?? []).flatMap((page) =>
    Array.isArray(page.records) ? page.records : []
  );
  const unreadCount = unread?.unreadCount ?? 0;

  if (isLoading) return null;
  if (notifications.length === 0) return null;

  const preview = notifications.slice(0, 3);

  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell
            className="h-4 w-4 text-slate-700"
            strokeWidth={1.5}
          />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
            {t("recentNotifications")}
          </h2>
          {unreadCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-700 px-1.5 text-[10px] font-bold text-white">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </div>
        <Link
          href="/tech/notifications"
          className="flex items-center gap-0.5 text-xs font-medium text-teal-700 hover:brightness-90"
        >
          {t("viewAll")}
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="flex flex-col gap-2">
        {preview.map((notif) => {
          const flagNotif = isFlag(notif);
          return (
            <Link
              key={notif._id}
              href="/tech/notifications"
              className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5 transition-colors hover:border-slate-300"
            >
              <div
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                  flagNotif
                    ? "bg-amber-50 text-amber-700"
                    : "bg-slate-50 text-slate-700"
                }`}
              >
                {flagNotif ? (
                  <Flag className="h-3 w-3" />
                ) : (
                  <Bell className="h-3 w-3" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-slate-900">
                  {notif.title ?? notif.text ?? t("notification")}
                </p>
                {notif.heading && (
                  <p className="mt-0.5 truncate text-xs text-slate-700">
                    {notif.heading}
                  </p>
                )}
              </div>
              <span className="shrink-0 text-[10px] text-slate-400">
                {timeAgo(notif.createdAt)}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
};
