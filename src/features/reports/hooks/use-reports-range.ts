"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";

import { PRESET_NAMES, resolvePreset, type PresetName } from "@/shared/lib/date-range-utils";

import type { ReportsDateType, ReportsRangeContext } from "../types";

const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Single source of truth for the current report date range.
 * Reads `from`, `to`, and `dateType` from URL search params.
 * Every report screen uses this instead of re-parsing the URL.
 */
function parsePresetParam(value: string | null): PresetName | null {
  if (!value) return null;
  return PRESET_NAMES.includes(value as PresetName) ? (value as PresetName) : null;
}

export function useReportsRange(): ReportsRangeContext {
  const searchParams = useSearchParams();

  const fromParam = searchParams.get("from");
  const toParam = searchParams.get("to");
  const presetParam = parsePresetParam(searchParams.get("preset"));
  const dateType: ReportsDateType =
    searchParams.get("dateType") === "invoiceDate" ? "invoiceDate" : "finalizeDate";

  return useMemo(() => {
    const validFrom = fromParam && ISO_RE.test(fromParam);
    const validTo = toParam && ISO_RE.test(toParam);

    if (validFrom && validTo) {
      return { startIso: fromParam, endIso: toParam, dateType };
    }

    const fallback = resolvePreset(presetParam ?? "last30");
    return { startIso: fallback.start, endIso: fallback.end, dateType };
  }, [fromParam, toParam, presetParam, dateType]);
}
