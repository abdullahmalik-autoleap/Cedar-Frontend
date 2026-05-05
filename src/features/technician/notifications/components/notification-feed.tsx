"use client"; // Client: uses hooks, IntersectionObserver, router

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Bell, CheckCheck, RefreshCw, UserMinus, Wrench } from "lucide-react";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import type { TechNotification } from "../types";
import {
  type NotificationFilter,
  filterNotifications,
  parseNotificationCopy,
} from "../lib/notification-copy";
import {
  useTechNotifications,
  useMarkAllNotificationsRead,
  useMarkNotificationsRead,
} from "../hooks/use-tech-notifications";

// ── Filter config ─────────────────────────────────────

interface FilterOption {
  key: NotificationFilter;
  labelKey: string;
  icon?: typeof Wrench;
}

const FILTERS: FilterOption[] = [
  { key: "all", labelKey: "filterAll" },
  { key: "assigned", labelKey: "filterNewWork", icon: Wrench },
  { key: "unassigned", labelKey: "filterRemoved", icon: UserMinus },
  { key: "updated", labelKey: "filterUpdates", icon: RefreshCw },
];

// ── Icon per action type ──────────────────────────────

function NotifIcon({ action }: { action: string | undefined }) {
  const cls = "h-4 w-4 shrink-0";
  switch (action) {
    case "assigned":
      return <Wrench className={cn(cls, "text-teal-700")} strokeWidth={1.5} />;
    case "unassigned":
      return <UserMinus className={cn(cls, "text-amber-600")} strokeWidth={1.5} />;
    case "updated":
      return <RefreshCw className={cn(cls, "text-blue-600")} strokeWidth={1.5} />;
    default:
      return <Bell className={cn(cls, "text-slate-400")} strokeWidth={1.5} />;
  }
}

// ── Single notification card ──────────────────────────

interface NotifCardProps {
  notif: TechNotification;
  onTap: (notif: TechNotification) => void;
}

const NotifCard = ({ notif, onTap }: NotifCardProps) => {
  const parsed = parseNotificationCopy(notif);
  const isUnread = notif.isSeen === false;

  return (
    <button
      onClick={() => onTap(notif)}
      className={cn(
        "flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors",
        isUnread
          ? "border-teal-200 bg-teal-50/50"
          : "border-slate-200 bg-white",
      )}
    >
      <div className="mt-0.5">
        <NotifIcon action={notif.entityAction} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p
            className={cn(
              "truncate text-sm",
              isUnread ? "font-semibold text-slate-900" : "font-medium text-slate-700",
            )}
          >
            {parsed.headline}
          </p>
          {isUnread && (
            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-teal-700" />
          )}
        </div>
        {parsed.vehicle && (
          <p className={cn(textStyle.caption, "mt-0.5 truncate text-slate-600")}>
            {parsed.vehicle}
          </p>
        )}
        {parsed.roCode && (
          <p className={cn(textStyle.caption, "mt-0.5 text-slate-500")}>
            RO #{parsed.roCode}
          </p>
        )}
        <div className="mt-1 flex items-center gap-2">
          {parsed.context && (
            <span className={cn(textStyle.caption, "text-slate-400")}>
              {parsed.context}
            </span>
          )}
          <span className={cn(textStyle.caption, "text-slate-400")}>
            {parsed.relativeTime}
          </span>
        </div>
      </div>
    </button>
  );
};

// ── Main component ────────────────────────────────────

export const NotificationFeed = () => {
  const t = useTranslations("techNotifications");
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState<NotificationFilter>("all");

  const {
    data,
    isLoading,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useTechNotifications();

  const markAllRead = useMarkAllNotificationsRead();
  const markRead = useMarkNotificationsRead();

  const allNotifications = useMemo(
    () => data?.pages.flatMap((p) => p.records) ?? [],
    [data],
  );

  const filtered = useMemo(
    () => filterNotifications(allNotifications, activeFilter),
    [allNotifications, activeFilter],
  );

  const handleTapNotification = useCallback(
    (notif: TechNotification) => {
      if (notif.isSeen === false) {
        markRead.mutate([notif._id]);
      }
      if (notif.moduleId) {
        router.push(`/tech/jobs/${notif.moduleId}`);
      }
    },
    [markRead, router],
  );

  const handleMarkAllRead = useCallback(() => {
    markAllRead.mutate();
  }, [markAllRead]);

  // Infinite scroll sentinel
  const sentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          void fetchNextPage();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Loading state
  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-teal-700" />
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="py-8 text-center">
        <p className="text-sm text-slate-700">{t("loadError")}</p>
        <button
          onClick={() => refetch()}
          className="mt-2 text-sm font-medium text-teal-700 hover:brightness-90"
        >
          {t("retry")}
        </button>
      </div>
    );
  }

  const hasUnread = allNotifications.some((n) => n.isSeen === false);

  return (
    <div className="p-4">
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <h2 className={cn(textStyle.h3, "text-slate-900")}>{t("title")}</h2>
        {hasUnread && (
          <button
            onClick={handleMarkAllRead}
            disabled={markAllRead.isPending}
            className="flex items-center gap-1.5 text-xs font-medium text-teal-700 hover:brightness-90 disabled:opacity-50"
          >
            <CheckCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
            {t("markAllRead")}
          </button>
        )}
      </div>

      {/* Filter chips */}
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => {
          const isActive = activeFilter === f.key;
          return (
            <button
              key={f.key}
              onClick={() => setActiveFilter(f.key)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                isActive
                  ? "bg-teal-700 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200",
              )}
            >
              {f.icon && <f.icon className="h-3 w-3" strokeWidth={1.5} />}
              {t(f.labelKey)}
            </button>
          );
        })}
      </div>

      {/* Notification list */}
      {filtered.length === 0 ? (
        <div className="py-12 text-center">
          <Bell className="mx-auto h-8 w-8 text-slate-300" strokeWidth={1.5} />
          <p className="mt-2 text-sm text-slate-400">
            {activeFilter === "all"
              ? t("noNotifications")
              : t("noFilteredNotifications")}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((notif) => (
            <NotifCard
              key={notif._id}
              notif={notif}
              onTap={handleTapNotification}
            />
          ))}
        </div>
      )}

      {/* Infinite scroll sentinel */}
      <div ref={sentinelRef} className="h-px" />
      {isFetchingNextPage && (
        <div className="flex justify-center py-4">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-teal-700" />
        </div>
      )}
    </div>
  );
};
