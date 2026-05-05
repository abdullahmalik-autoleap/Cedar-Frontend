"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import { endOfISOWeek, endOfMonth, format, parseISO, startOfISOWeek, startOfMonth } from "date-fns";

import { useLocation } from "@/shared/providers/location-provider";

import { generateYoyBuckets, MAX_BUCKETS, type YoyGranularity } from "../lib/yoy-period-buckets";
import { isoDateToWeekInputValue, weekInputToIsoRange } from "../lib/yoy-week-input";
import type { ReportsDateType } from "../types";

const ISO = "yyyy-MM-dd";

interface YoyControlsProps {
  granularity: YoyGranularity;
  fromIso: string;
  toIso: string;
  onRangeChange: (from: string, to: string, g: YoyGranularity) => void;
}

// ── Component ────────────────────────────────────────
export const YoyControls = ({ granularity, fromIso, toIso, onRangeChange }: YoyControlsProps) => {
  const t = useTranslations("reports.yoy");
  const tReports = useTranslations("reports");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { shops, selectedShopId, selectShop, switching, loading: locationLoading } = useLocation();
  const [locationOpen, setLocationOpen] = useState(false);
  const locationMenuRef = useRef<HTMLDivElement>(null);

  const dateType: ReportsDateType =
    searchParams.get("dateType") === "invoiceDate" ? "invoiceDate" : "finalizeDate";
  const laborMode: "item" | "worked" =
    searchParams.get("yoyLaborMode") === "worked" ? "worked" : "item";

  const selectedShop = useMemo(
    () => shops.find((shop) => shop._id === selectedShopId) ?? null,
    [selectedShopId, shops],
  );

  const hasLocationOptions = shops.length > 1;
  const pickerDisabled = switching || locationLoading;

  const bucketCount = useMemo(
    () => generateYoyBuckets(fromIso, toIso, granularity).length,
    [fromIso, granularity, toIso],
  );

  const maxForMode = MAX_BUCKETS[granularity];

  useEffect(() => {
    if (!locationOpen) return;
    const closeMenu = (event: MouseEvent) => {
      if (locationMenuRef.current && !locationMenuRef.current.contains(event.target as Node)) {
        setLocationOpen(false);
      }
    };
    document.addEventListener("mousedown", closeMenu);
    return () => document.removeEventListener("mousedown", closeMenu);
  }, [locationOpen]);

  const handleDateTypeChange = (next: ReportsDateType) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("dateType", next);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleLaborModeChange = (next: "item" | "worked") => {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "worked") {
      params.set("yoyLaborMode", "worked");
    } else {
      params.delete("yoyLaborMode");
    }
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleGranularityChange = (next: YoyGranularity) => {
    if (next === granularity) return;
    const from = parseISO(fromIso);
    const to = parseISO(toIso);
    if (next === "month") {
      onRangeChange(format(startOfMonth(from), ISO), format(endOfMonth(to), ISO), next);
    } else {
      onRangeChange(format(startOfISOWeek(from), ISO), format(endOfISOWeek(to), ISO), next);
    }
  };

  const monthFromValue = format(parseISO(fromIso), "yyyy-MM");
  const monthToValue = format(parseISO(toIso), "yyyy-MM");

  const handleMonthFromChange = (value: string) => {
    if (!value) return;
    const [y, m] = value.split("-").map(Number);
    const from = format(new Date(y!, m! - 1, 1), ISO);
    const toD = parseISO(toIso);
    const fromD = parseISO(from);
    if (fromD > toD) {
      onRangeChange(from, format(endOfMonth(fromD), ISO), granularity);
    } else {
      onRangeChange(from, toIso, granularity);
    }
  };

  const handleMonthToChange = (value: string) => {
    if (!value) return;
    const [y, m] = value.split("-").map(Number);
    const to = format(endOfMonth(new Date(y!, m! - 1, 1)), ISO);
    const fromD = parseISO(fromIso);
    const toD = parseISO(to);
    if (toD < fromD) {
      onRangeChange(fromIso, to, granularity);
    } else {
      onRangeChange(fromIso, to, granularity);
    }
  };

  const weekFromValue = isoDateToWeekInputValue(fromIso);
  const weekToValue = isoDateToWeekInputValue(toIso);

  const handleWeekFromChange = (value: string) => {
    const r = weekInputToIsoRange(value);
    if (!r) return;
    const fromD = parseISO(r.from);
    const toD = parseISO(toIso);
    if (fromD > toD) {
      onRangeChange(r.from, r.to, granularity);
    } else {
      onRangeChange(r.from, toIso, granularity);
    }
  };

  const handleWeekToChange = (value: string) => {
    const r = weekInputToIsoRange(value);
    if (!r) return;
    const fromD = parseISO(fromIso);
    const toD = parseISO(r.to);
    if (toD < fromD) {
      onRangeChange(fromIso, r.to, granularity);
    } else {
      onRangeChange(fromIso, r.to, granularity);
    }
  };

  const pill = (g: YoyGranularity, label: string) => (
    <button
      key={g}
      type="button"
      onClick={() => handleGranularityChange(g)}
      className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
        granularity === g
          ? "bg-teal-700 text-white shadow-xs dark:bg-teal-700"
          : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-[#1A2234] dark:text-slate-200 dark:hover:bg-[#243044]"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="relative z-20 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-[#243044] dark:bg-[#111827]">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {pill("month", t("granularityMonth"))}
        {pill("week", t("granularityWeek"))}
      </div>

      <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
        {granularity === "month" ? (
          <>
            <LabeledControl label={t("fromPeriod")}>
              <input
                type="month"
                value={monthFromValue}
                onChange={(e) => handleMonthFromChange(e.target.value)}
                className="h-12 min-w-[10rem] rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-900 shadow-xs outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-200 dark:border-[#243044] dark:bg-[#2D3B52] dark:text-slate-100 dark:focus:border-teal-600 dark:focus:ring-teal-900/40"
              />
            </LabeledControl>
            <LabeledControl label={t("toPeriod")}>
              <input
                type="month"
                value={monthToValue}
                onChange={(e) => handleMonthToChange(e.target.value)}
                className="h-12 min-w-[10rem] rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-900 shadow-xs outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-200 dark:border-[#243044] dark:bg-[#2D3B52] dark:text-slate-100 dark:focus:border-teal-600 dark:focus:ring-teal-900/40"
              />
            </LabeledControl>
          </>
        ) : null}

        {granularity === "week" ? (
          <>
            <LabeledControl label={t("fromPeriod")}>
              <input
                type="week"
                value={weekFromValue}
                onChange={(e) => handleWeekFromChange(e.target.value)}
                className="h-12 min-w-[10rem] rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-900 shadow-xs outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-200 dark:border-[#243044] dark:bg-[#2D3B52] dark:text-slate-100 dark:focus:border-teal-600 dark:focus:ring-teal-900/40"
              />
            </LabeledControl>
            <LabeledControl label={t("toPeriod")}>
              <input
                type="week"
                value={weekToValue}
                onChange={(e) => handleWeekToChange(e.target.value)}
                className="h-12 min-w-[10rem] rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-900 shadow-xs outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-200 dark:border-[#243044] dark:bg-[#2D3B52] dark:text-slate-100 dark:focus:border-teal-600 dark:focus:ring-teal-900/40"
              />
            </LabeledControl>
          </>
        ) : null}

        {hasLocationOptions ? (
          <LabeledControl label={tReports("labelLocation")}>
            <div ref={locationMenuRef} className="relative">
              <button
                type="button"
                disabled={pickerDisabled}
                onClick={() => setLocationOpen((value) => !value)}
                className="flex h-12 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#243044] dark:bg-[#2D3B52] dark:text-slate-200 dark:hover:bg-[#243044]"
                aria-busy={switching}
              >
                <MapPin className="h-4 w-4 text-teal-700 dark:text-teal-400" strokeWidth={1.5} />
                <span className="max-w-48 truncate">
                  {switching ? tReports("locationSwitching") : selectedShop?.name ?? tReports("contextNoShop")}
                </span>
                <ChevronDown className="h-4 w-4 text-slate-400" strokeWidth={1.5} />
              </button>

              {locationOpen && !pickerDisabled ? (
                <div className="absolute left-0 top-full z-50 mt-1 max-h-56 min-w-full overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-[#243044] dark:bg-[#111827]">
                  {shops.map((shop) => {
                    const active = selectedShopId === shop._id;
                    return (
                      <button
                        key={shop._id}
                        type="button"
                        onClick={() => {
                          selectShop(shop._id);
                          setLocationOpen(false);
                        }}
                        className={`flex w-full items-center gap-2 px-3 py-2 text-sm transition-colors ${
                          active
                            ? "bg-teal-50 text-teal-800 dark:bg-teal-900/30 dark:text-teal-100"
                            : "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-[#1A2234]"
                        }`}
                      >
                        <span className="min-w-0 flex-1 truncate text-left">{shop.name}</span>
                        {active ? <Check className="h-4 w-4 text-teal-700 dark:text-teal-400" strokeWidth={1.5} /> : null}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          </LabeledControl>
        ) : null}

        <LabeledControl label={tReports("labelDateBasis")} htmlFor="yoy-report-date-type">
          <select
            id="yoy-report-date-type"
            value={dateType}
            onChange={(event) => handleDateTypeChange(event.target.value as ReportsDateType)}
            className="h-12 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-700 shadow-xs outline-none transition-colors focus:border-teal-700 focus:ring-2 focus:ring-teal-200 dark:border-[#243044] dark:bg-[#2D3B52] dark:text-slate-200 dark:focus:border-teal-600 dark:focus:ring-teal-900/40"
          >
            <option value="finalizeDate">{tReports("dateTypeFinalize")}</option>
            <option value="invoiceDate">{tReports("dateTypeInvoice")}</option>
          </select>
        </LabeledControl>

        <LabeledControl label={t("laborModeLabel")} htmlFor="yoy-report-labor-mode">
          <select
            id="yoy-report-labor-mode"
            value={laborMode}
            onChange={(event) => handleLaborModeChange(event.target.value as "item" | "worked")}
            title={t("laborModeHelp")}
            className="h-12 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-700 shadow-xs outline-none transition-colors focus:border-teal-700 focus:ring-2 focus:ring-teal-200 dark:border-[#243044] dark:bg-[#2D3B52] dark:text-slate-200 dark:focus:border-teal-600 dark:focus:ring-teal-900/40"
          >
            <option value="item">{t("laborModeItem")}</option>
            <option value="worked">{t("laborModeWorked")}</option>
          </select>
        </LabeledControl>
      </div>

      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        {t("bucketCountHint", { count: bucketCount, max: maxForMode })}
      </p>
    </div>
  );
};

function LabeledControl({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {htmlFor ? <label htmlFor={htmlFor}>{label}</label> : label}
      </span>
      {children}
    </div>
  );
}
