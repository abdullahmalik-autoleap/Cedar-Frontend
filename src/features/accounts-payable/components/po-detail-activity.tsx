"use client";

import { format, parseISO } from "date-fns";
import { useLocale, useTranslations } from "next-intl";

import type { PurchaseOrderActivityLogEntry } from "@/features/accounts-payable/types";

interface PoDetailActivityProps {
  entries: PurchaseOrderActivityLogEntry[];
  loading: boolean;
}

function formatLogDate(iso: string | null | undefined, locale: string): string {
  if (!iso) return "—";
  try {
    return format(parseISO(iso), locale.startsWith("fr") ? "d MMM yyyy HH:mm" : "MMM d, yyyy h:mm a");
  } catch {
    return "—";
  }
}

export const PoDetailActivity = ({ entries, loading }: PoDetailActivityProps) => {
  const t = useTranslations("accountsPayable");
  const locale = useLocale();

  if (loading) {
    return <p className="text-sm text-gray-500 dark:text-gray-400">{t("detailActivityLoading")}</p>;
  }

  if (entries.length === 0) {
    return (
      <p className="text-sm text-gray-500 dark:text-gray-400">{t("detailNoActivity")}</p>
    );
  }

  return (
    <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200 dark:divide-gray-800 dark:border-gray-700">
      {entries.map((entry) => (
        <li key={entry._id} className="px-3 py-3 sm:px-4">
          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            {entry.title?.trim() || entry.entityAction?.trim() || t("detailActivityFallbackTitle")}
          </p>
          {entry.text?.trim() ? (
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{entry.text.trim()}</p>
          ) : null}
          <p className="mt-2 text-xs text-gray-500 dark:text-gray-500">
            {entry.actionBy?.trim() ? `${entry.actionBy.trim()} · ` : null}
            {formatLogDate(entry.createdAt, locale)}
          </p>
        </li>
      ))}
    </ul>
  );
};
