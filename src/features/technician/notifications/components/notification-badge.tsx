"use client"; // Client: uses hook for unread count

import { useTechUnreadCount } from "../hooks/use-tech-notifications";

// ── Component ────────────────────────────────────────

export const NotificationBadge = () => {
  const { data } = useTechUnreadCount();
  const count = data?.unreadCount ?? 0;

  if (count === 0) return null;

  return (
    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-700 px-1.5 text-[10px] font-bold text-white">
      {count > 99 ? "99+" : count}
    </span>
  );
};
