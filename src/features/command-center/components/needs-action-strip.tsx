"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, BellDot, PackageSearch } from "lucide-react";
import { useTranslations } from "next-intl";

import type { NeedsActionCounts } from "../types";

interface NeedsActionStripProps {
  counts: NeedsActionCounts;
}

export const NeedsActionStrip = ({ counts }: NeedsActionStripProps) => {
  const t = useTranslations("commandCenter");
  const totalFlags = counts.unresolvedTechFlags + counts.unresolvedOfficeFlags;
  const hasItems = totalFlags > 0 || counts.pendingRequests > 0 || counts.partsAwaiting > 0;

  const countsKey = useMemo(
    () =>
      [
        counts.unresolvedTechFlags,
        counts.unresolvedOfficeFlags,
        counts.pendingRequests,
        counts.partsAwaiting,
      ].join(":"),
    [
      counts.partsAwaiting,
      counts.pendingRequests,
      counts.unresolvedOfficeFlags,
      counts.unresolvedTechFlags,
    ]
  );

  const [dismissedKey, setDismissedKey] = useState<string | null>(null);

  useEffect(() => {
    if (hasItems) return;
    // When there is nothing to show, clear dismissal so the next non-zero session matches legacy behavior
    // (strip reappears after counts were all zero, even if the signature matches a prior dismiss).
    queueMicrotask(() => {
      setDismissedKey(null);
    });
  }, [hasItems]);

  const isDismissedForCurrentCounts = dismissedKey === countsKey;
  if (!hasItems || isDismissedForCurrentCounts) return null;

  return (
    <div className="rounded-lg border border-blue-300 bg-blue-50 px-3 py-2 dark:border-blue-400/30 dark:bg-blue-950/30">
      <div className="flex flex-wrap items-center gap-2">
        {totalFlags > 0 ? (
          <Link
            className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-1 text-xs font-semibold text-red-700 dark:bg-[rgba(185,28,28,0.15)] dark:text-red-400"
            href="#command-center-vehicles"
          >
            <AlertTriangle className="h-3 w-3" strokeWidth={1.5} />
            {t("needsAction.flags", { count: totalFlags })}
          </Link>
        ) : null}

        {counts.pendingRequests > 0 ? (
          <Link
            className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-800 dark:bg-blue-900/40 dark:text-blue-300"
            href="/calendar"
          >
            <BellDot className="h-3 w-3" strokeWidth={1.5} />
            {t("needsAction.pendingRequests", { count: counts.pendingRequests })}
          </Link>
        ) : null}

        {counts.partsAwaiting > 0 ? (
          <Link
            className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-800 dark:bg-[rgba(29,78,216,0.15)] dark:text-blue-300"
            href="#command-center-vehicles"
          >
            <PackageSearch className="h-3 w-3" strokeWidth={1.5} />
            {t("needsAction.partsAwaiting", { count: counts.partsAwaiting })}
          </Link>
        ) : null}

        <button
          className="ml-auto rounded-lg border border-blue-300 bg-white px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-blue-700 hover:bg-blue-50 dark:border-blue-400/30 dark:bg-transparent dark:text-blue-300 dark:hover:bg-blue-900/20"
          onClick={() => setDismissedKey(countsKey)}
          type="button"
        >
          {t("needsAction.dismiss")}
        </button>
      </div>
    </div>
  );
};
