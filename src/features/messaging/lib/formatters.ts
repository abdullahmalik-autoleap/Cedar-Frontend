function getLocaleTag(locale: string): string {
  return locale.startsWith("fr") ? "fr-CA" : "en-US";
}

function isSameDay(left: Date, right: Date): boolean {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  );
}

/**
 * Format a message timestamp.
 * - Same day → "10:02 AM"
 * - Yesterday → "Yesterday"
 * - Within 7 days → day name "Mon"
 * - Older → "Apr 8"
 */
export function formatMessageTime(iso: string, locale: string): string {
  const date = new Date(iso);
  const now = new Date();
  const localeTag = getLocaleTag(locale);

  const isToday = isSameDay(date, now);

  if (isToday) {
    return date.toLocaleTimeString(localeTag, { hour: "numeric", minute: "2-digit" });
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday = isSameDay(date, yesterday);

  if (isYesterday) return localeTag.startsWith("fr") ? "Hier" : "Yesterday";

  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 7) {
    return date.toLocaleDateString(localeTag, { weekday: "short" });
  }

  return date.toLocaleDateString(localeTag, { month: "short", day: "numeric" });
}

/** Format full timestamp for message bubbles: "Apr 8, 10:02 AM" */
export function formatBubbleTime(iso: string, locale: string): string {
  return new Date(iso).toLocaleString(getLocaleTag(locale), {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatDayDivider(iso: string, locale: string): string {
  const date = new Date(iso);
  const now = new Date();
  const localeTag = getLocaleTag(locale);
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  if (isSameDay(date, now)) {
    return locale.startsWith("fr") ? "Aujourd’hui" : "Today";
  }

  if (isSameDay(date, yesterday)) {
    return locale.startsWith("fr") ? "Hier" : "Yesterday";
  }

  return date.toLocaleDateString(localeTag, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

/** Format phone number for display: "6093851044" → "(609) 385-1044" */
export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return phone;
}
