"use client"; // Client: manages popover open/close state and date selection

import { useState, useRef, useEffect, useCallback } from "react";

import { useTranslations } from "next-intl";
import { Calendar, ChevronDown, Check } from "lucide-react";
import { DayPicker } from "react-day-picker";
import { format, parse, isValid } from "date-fns";

import {
  resolvePreset,
  resolveRelativeInterval,
  formatRangeLabel,
  detectActivePreset,
  PRESET_NAMES,
  INTERVAL_UNITS,
} from "@/shared/lib/date-range-utils";
import type { PresetName, IntervalUnit } from "@/shared/lib/date-range-utils";

import "react-day-picker/style.css";

// ── Types ────────────────────────────────────────────
interface TimePeriodPickerProps {
  currentStart: string;
  currentEnd: string;
  locale: string;
  onRangeChange: (start: string, end: string, presetName?: string) => void;
}

type TabMode = "presets" | "relative" | "custom";

const ISO = "yyyy-MM-dd";

// ── Component ────────────────────────────────────────
export const TimePeriodPicker = ({
  currentStart,
  currentEnd,
  locale,
  onRangeChange,
}: TimePeriodPickerProps) => {
  const t = useTranslations("timePicker");

  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<TabMode>("presets");
  const popoverRef = useRef<HTMLDivElement>(null);

  const [relCount, setRelCount] = useState(30);
  const [relUnit, setRelUnit] = useState<IntervalUnit>("days");
  const [relEndToday, setRelEndToday] = useState(true);
  const [relEndDate, setRelEndDate] = useState("");

  const [customFrom, setCustomFrom] = useState(currentStart);
  const [customTo, setCustomTo] = useState(currentEnd);
  const [activeField, setActiveField] = useState<"from" | "to">("from");

  const activePreset = detectActivePreset(currentStart, currentEnd);
  const displayLabel = activePreset
    ? t(activePreset)
    : formatRangeLabel(currentStart, currentEnd, locale);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [open]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const applyRange = useCallback(
    (start: string, end: string, presetName?: string) => {
      onRangeChange(start, end, presetName);
      setOpen(false);
    },
    [onRangeChange],
  );

  function handlePresetClick(name: PresetName) {
    const range = resolvePreset(name);
    applyRange(range.start, range.end, name);
  }

  function handleRelativeApply() {
    const endD = relEndToday ? new Date() : parse(relEndDate, ISO, new Date());
    if (!isValid(endD)) return;
    const range = resolveRelativeInterval(relCount, relUnit, endD);
    applyRange(range.start, range.end);
  }

  function handleCustomApply() {
    const fromD = parse(customFrom, ISO, new Date());
    const toD = parse(customTo, ISO, new Date());
    if (!isValid(fromD) || !isValid(toD)) return;
    if (fromD > toD) return;
    applyRange(customFrom, customTo);
  }

  function handleDayPickerSelect(range: { from?: Date; to?: Date } | undefined) {
    if (!range) return;
    if (range.from && range.to) {
      setCustomFrom(format(range.from, ISO));
      setCustomTo(format(range.to, ISO));
      setActiveField("to");
    } else if (range.from) {
      setCustomFrom(format(range.from, ISO));
      setCustomTo(format(range.from, ISO));
      setActiveField("to");
    }
  }

  const calendarFrom = parse(customFrom, ISO, new Date());
  const calendarTo = parse(customTo, ISO, new Date());
  const calendarSelected =
    isValid(calendarFrom) && isValid(calendarTo)
      ? { from: calendarFrom, to: calendarTo }
      : undefined;

  const tabClass = (mode: TabMode) =>
    `flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
      tab === mode
        ? "bg-white text-gray-900 shadow-sm dark:bg-gray-700 dark:text-gray-100"
        : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
    }`;

  const presetBtnClass = (active: boolean) =>
    `flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
      active
        ? "border border-amber-300/70 bg-amber-50/60 font-medium text-gray-900 dark:border-amber-500/40 dark:bg-amber-900/20 dark:text-gray-100"
        : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800"
    }`;

  return (
    <div ref={popoverRef} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex max-w-[320px] items-center gap-2.5 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-semibold text-gray-900 shadow-sm transition-colors hover:border-gray-400 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-100 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100 dark:hover:border-gray-500 dark:hover:bg-gray-800 dark:focus-visible:ring-teal-900/50"
        data-testid="time-period-trigger"
      >
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-500/80 dark:bg-amber-400/80" aria-hidden />
        <Calendar className="h-4 w-4 text-gray-500 dark:text-gray-400" />
        <span className="truncate" suppressHydrationWarning>{displayLabel}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-gray-400 transition-transform dark:text-gray-500 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-[420px] rounded-xl border border-gray-300 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-900">
          {/* Tab bar */}
          <div className="flex gap-1 rounded-t-xl border-b border-gray-200 bg-gray-50/80 p-1.5 dark:border-gray-700 dark:bg-gray-800">
            <button className={tabClass("presets")} onClick={() => setTab("presets")}>
              {t("presets")}
            </button>
            <button className={tabClass("relative")} onClick={() => setTab("relative")}>
              {t("relative")}
            </button>
            <button
              className={tabClass("custom")}
              onClick={() => {
                setTab("custom");
                setActiveField("from");
              }}
            >
              {t("custom")}
            </button>
          </div>

          {/* Presets panel */}
          {tab === "presets" && (
            <div className="max-h-80 overflow-y-auto p-2">
              <div className="grid grid-cols-2 gap-1">
                {PRESET_NAMES.map((name) => {
                  const isActive = activePreset === name;
                  return (
                    <button
                      key={name}
                      className={presetBtnClass(isActive)}
                      onClick={() => handlePresetClick(name)}
                    >
                      {t(name)}
                      {isActive && <Check className="h-3.5 w-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Relative panel */}
          {tab === "relative" && (
            <div className="space-y-4 p-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500 dark:text-gray-400">{t("last")}</span>
                <input
                  type="number"
                  min={1}
                  max={999}
                  value={relCount}
                  onChange={(e) => setRelCount(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-20 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-center text-sm font-medium text-gray-900 outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
                />
                <select
                  value={relUnit}
                  onChange={(e) => setRelUnit(e.target.value as IntervalUnit)}
                  className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-medium text-gray-900 outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
                >
                  {INTERVAL_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {t(u)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <span className="text-sm text-gray-500 dark:text-gray-400">{t("ending")}</span>
                <div className="flex items-center gap-3">
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="radio"
                      checked={relEndToday}
                      onChange={() => setRelEndToday(true)}
                      className="h-4 w-4 border-gray-300 text-teal-600 focus:ring-teal-500"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      {t("endingToday")}
                    </span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="radio"
                      checked={!relEndToday}
                      onChange={() => setRelEndToday(false)}
                      className="h-4 w-4 border-gray-300 text-teal-600 focus:ring-teal-500"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      {t("endingCustom")}
                    </span>
                  </label>
                </div>
                {!relEndToday && (
                  <input
                    type="date"
                    value={relEndDate}
                    onChange={(e) => setRelEndDate(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
                  />
                )}
              </div>

              <RelativePreview count={relCount} unit={relUnit} endToday={relEndToday} endDate={relEndDate} locale={locale} />

              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                >
                  {t("cancel")}
                </button>
                <button
                  onClick={handleRelativeApply}
                  className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800"
                >
                  {t("apply")}
                </button>
              </div>
            </div>
          )}

          {/* Custom range panel */}
          {tab === "custom" && (
            <div className="space-y-3 p-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className={`flex-1 rounded-lg border-2 p-0.5 transition-colors ${
                    activeField === "from"
                      ? "border-teal-500 bg-teal-50/50 dark:border-teal-400 dark:bg-teal-900/20"
                      : "border-transparent"
                  }`}
                  onClick={() => setActiveField("from")}
                >
                  <label
                    className={`mb-0.5 block text-xs font-medium transition-colors ${
                      activeField === "from"
                        ? "text-teal-600 dark:text-teal-400"
                        : "text-gray-500 dark:text-gray-400"
                    }`}
                  >
                    {t("from")}
                  </label>
                  <input
                    type="date"
                    value={customFrom}
                    onChange={(e) => setCustomFrom(e.target.value)}
                    onFocus={() => setActiveField("from")}
                    className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
                  />
                </button>
                <span className="mt-5 text-gray-400">&ndash;</span>
                <button
                  type="button"
                  className={`flex-1 rounded-lg border-2 p-0.5 transition-colors ${
                    activeField === "to"
                      ? "border-teal-500 bg-teal-50/50 dark:border-teal-400 dark:bg-teal-900/20"
                      : "border-transparent"
                  }`}
                  onClick={() => setActiveField("to")}
                >
                  <label
                    className={`mb-0.5 block text-xs font-medium transition-colors ${
                      activeField === "to"
                        ? "text-teal-600 dark:text-teal-400"
                        : "text-gray-500 dark:text-gray-400"
                    }`}
                  >
                    {t("to")}
                  </label>
                  <input
                    type="date"
                    value={customTo}
                    onChange={(e) => setCustomTo(e.target.value)}
                    onFocus={() => setActiveField("to")}
                    className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
                  />
                </button>
              </div>

              <div className="flex justify-center">
                <DayPicker
                  mode="range"
                  selected={calendarSelected}
                  onSelect={handleDayPickerSelect}
                  numberOfMonths={2}
                  defaultMonth={
                    isValid(calendarFrom)
                      ? new Date(calendarFrom.getFullYear(), calendarFrom.getMonth() - 1)
                      : undefined
                  }
                  classNames={{
                    root: "rdp-custom text-sm",
                    day: "h-8 w-8 rounded-md text-center transition-colors hover:bg-gray-100 dark:hover:bg-gray-800",
                    selected: "bg-teal-600 text-white hover:bg-teal-700 dark:hover:bg-teal-500",
                    range_middle: "bg-teal-50 dark:bg-teal-900/30",
                    today: "font-bold text-teal-600 dark:text-teal-400",
                    chevron: "fill-gray-500 dark:fill-gray-400",
                  }}
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-gray-200 pt-3 dark:border-gray-700">
                <button
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                >
                  {t("cancel")}
                </button>
                <button
                  onClick={handleCustomApply}
                  className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800"
                >
                  {t("apply")}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ── Internal helpers ─────────────────────────────────

function RelativePreview({
  count,
  unit,
  endToday,
  endDate,
  locale,
}: {
  count: number;
  unit: IntervalUnit;
  endToday: boolean;
  endDate: string;
  locale: string;
}) {
  const endD = endToday ? new Date() : parse(endDate, ISO, new Date());
  if (!isValid(endD)) return null;
  const range = resolveRelativeInterval(count, unit, endD);
  return (
    <p className="text-xs text-gray-500 dark:text-gray-400" suppressHydrationWarning>
      {formatRangeLabel(range.start, range.end, locale)}
    </p>
  );
}
