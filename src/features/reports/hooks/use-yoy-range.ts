"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { endOfYear, format, isValid, parseISO, startOfYear, subYears } from "date-fns";

import type { YoyGranularity } from "../lib/yoy-period-buckets";

const ISO = "yyyy-MM-dd";
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Defaults to the last complete calendar year (Jan 1 – Dec 31 of last year).
 * This ensures both the selected period and its prior-year counterpart (year before last)
 * are fully complete and have data, regardless of where in the current year the user opens the report.
 */
function defaultFromTo(): { from: string; to: string } {
  const lastYear = subYears(new Date(), 1);
  return {
    from: format(startOfYear(lastYear), ISO),
    to: format(endOfYear(lastYear), ISO),
  };
}

function parseGranularity(value: string | null): YoyGranularity {
  if (value === "week") return value;
  return "month";
}

export function useYoyRange() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const granularity = useMemo(
    () => parseGranularity(searchParams.get("yoyGranularity")),
    [searchParams],
  );

  const { fromIso, toIso } = useMemo(() => {
    const fallback = defaultFromTo();
    const rawFrom = searchParams.get("yoyFrom");
    const rawTo = searchParams.get("yoyTo");
    const from =
      rawFrom && ISO_DATE_RE.test(rawFrom) && isValid(parseISO(rawFrom)) ? rawFrom : fallback.from;
    const to = rawTo && ISO_DATE_RE.test(rawTo) && isValid(parseISO(rawTo)) ? rawTo : fallback.to;
    if (from > to) {
      return { fromIso: fallback.from, toIso: fallback.to };
    }
    return { fromIso: from, toIso: to };
  }, [searchParams]);

  const setRange = useCallback(
    (from: string, to: string, g: YoyGranularity) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("yoyGranularity", g);
      params.set("yoyFrom", from);
      params.set("yoyTo", to);
      if (!params.get("dateType")) params.set("dateType", "finalizeDate");
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  return { granularity, fromIso, toIso, setRange };
}
