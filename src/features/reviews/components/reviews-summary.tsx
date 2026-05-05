"use client";

import { Star } from "lucide-react";
import { useTranslations } from "next-intl";

import type { ReviewTotal } from "@/features/reviews/types";

// ── Types ────────────────────────────────────────────

interface ReviewsSummaryProps {
  total: ReviewTotal | undefined;
  isLoading: boolean;
  heading: string;
  emptyMessage: string;
  note?: string;
}

// ── Constants ─────────────────────────────────────────

const STAR_LEVELS = [5, 4, 3, 2, 1] as const;

// ── Component ────────────────────────────────────────

export const ReviewsSummary = ({
  total,
  isLoading,
  heading,
  emptyMessage,
  note,
}: ReviewsSummaryProps) => {
  const t = useTranslations("reviews");

  if (isLoading && !total) {
    return (
      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={`sk-${i}`}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900"
          >
            <div className="h-4 w-32 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
            <div className="mt-3 h-10 w-24 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
          </div>
        ))}
      </div>
    );
  }

  if (!total || total.totalReviews === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-900">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
          {heading}
        </h2>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{emptyMessage}</p>
      </div>
    );
  }

  const avg = total.totalReviews > 0 ? total.totalRating / total.totalReviews : 0;
  const avgRounded = Math.round(avg * 10) / 10;

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900 lg:col-span-3">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
          {heading}
        </h2>
        {note ? <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{note}</p> : null}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
          {t("averageRating")}
        </h3>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-3xl font-bold tabular-nums text-gray-900 dark:text-gray-100">
            {avgRounded}
          </span>
          <span className="flex text-amber-500" aria-hidden>
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                className={`h-4 w-4 shrink-0 ${n <= Math.round(avg) ? "fill-current" : "fill-none opacity-30"}`}
                strokeWidth={1.5}
              />
            ))}
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
          {t("totalReviews")}
        </h3>
        <p className="mt-2 text-3xl font-bold tabular-nums text-gray-900 dark:text-gray-100">
          {total.totalReviews}
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900 lg:col-span-1">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
          {t("starDistribution")}
        </h3>
        <ul className="mt-3 space-y-2">
          {STAR_LEVELS.map((star) => {
            const starKey = String(star) as "1" | "2" | "3" | "4" | "5";
            const count = total[starKey];
            const pct =
              total.totalReviews > 0 ? Math.min(100, Math.round((count / total.totalReviews) * 100)) : 0;
            return (
              <li key={star} className="flex items-center gap-2 text-sm">
                <span className="w-16 shrink-0 tabular-nums text-gray-600 dark:text-gray-400">
                  {t("starRow", { n: star })}
                </span>
                <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                  <div
                    className="h-full rounded-full bg-teal-600 dark:bg-teal-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-8 shrink-0 text-right tabular-nums text-gray-700 dark:text-gray-300">
                  {count}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};
