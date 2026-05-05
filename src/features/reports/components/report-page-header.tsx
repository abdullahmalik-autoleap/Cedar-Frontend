"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, MapPin } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { TimePeriodPicker } from "@/shared/components/time-period-picker";
import { useLocation } from "@/shared/providers/location-provider";

import type { ReportsDateType } from "../types";
import { useReportsRange } from "../hooks/use-reports-range";

interface ReportPageHeaderProps {
  title: string;
  subtitle: string;
  actions?: ReactNode;
  filterBar?: ReactNode;
  filterPanel?: ReactNode;
  extraControls?: ReactNode;
  showDateBasis?: boolean;
}

export const ReportPageHeader = ({
  title,
  subtitle,
  actions,
  filterBar,
  filterPanel,
  extraControls,
  showDateBasis = true,
}: ReportPageHeaderProps) => {
  const t = useTranslations("reports");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { startIso, endIso, dateType } = useReportsRange();
  const { shops, selectedShopId, selectShop, switching, loading: locationLoading } = useLocation();
  const [locationOpen, setLocationOpen] = useState(false);
  const locationMenuRef = useRef<HTMLDivElement>(null);

  const selectedShop = useMemo(
    () => shops.find((shop) => shop._id === selectedShopId) ?? null,
    [selectedShopId, shops],
  );

  const hasLocationOptions = shops.length > 1;
  const pickerDisabled = switching || locationLoading;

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

  const handleRangeChange = (start: string, end: string, presetName?: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("from", start);
    params.set("to", end);
    if (presetName) {
      params.set("preset", presetName);
    } else {
      params.delete("preset");
    }
    if (!params.get("dateType")) params.set("dateType", "finalizeDate");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <section className="mb-6">
      <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{title}</h1>
          <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
        </div>
        {actions ? <div className="shrink-0">{actions}</div> : null}
      </div>

      <div className="relative z-20 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm dark:border-gray-700 dark:bg-gray-900">
        <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
          {hasLocationOptions ? (
            <LabeledControl label={t("labelLocation")}>
              <div ref={locationMenuRef} className="relative">
                <button
                  type="button"
                  disabled={pickerDisabled}
                  onClick={() => setLocationOpen((value) => !value)}
                  className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-slate-50 px-2.5 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-750"
                  aria-busy={switching}
                >
                  <MapPin className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                  <span className="max-w-48 truncate">
                    {switching
                      ? t("locationSwitching")
                      : selectedShop?.name ?? t("contextNoShop")}
                  </span>
                  <ChevronDown className="h-3 w-3 text-gray-400" />
                </button>

                {locationOpen && !pickerDisabled ? (
                  <div className="absolute left-0 top-full z-50 mt-1 max-h-56 min-w-full overflow-y-auto rounded-lg border border-gray-200 bg-white py-1 shadow-lg dark:border-gray-700 dark:bg-gray-800">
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
                              ? "bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300"
                              : "text-gray-600 hover:bg-slate-50 dark:text-gray-300 dark:hover:bg-gray-700/60"
                          }`}
                        >
                          <span className="min-w-0 flex-1 truncate text-left">{shop.name}</span>
                          {active ? (
                            <Check className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            </LabeledControl>
          ) : null}

          {showDateBasis ? (
            <LabeledControl label={t("labelDateBasis")} htmlFor="report-date-type">
              <select
                id="report-date-type"
                value={dateType}
                onChange={(event) => handleDateTypeChange(event.target.value as ReportsDateType)}
                className="rounded-lg border border-gray-200 bg-slate-50 px-2.5 py-1.5 text-sm font-medium text-gray-700 outline-none transition-colors focus:border-teal-500 focus:ring-1 focus:ring-teal-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:focus:border-teal-400 dark:focus:ring-teal-400"
              >
                <option value="finalizeDate">{t("dateTypeFinalize")}</option>
                <option value="invoiceDate">{t("dateTypeInvoice")}</option>
              </select>
            </LabeledControl>
          ) : null}

          <LabeledControl label={t("labelPeriod")}>
            <TimePeriodPicker
              currentStart={startIso}
              currentEnd={endIso}
              locale={locale}
              onRangeChange={handleRangeChange}
            />
          </LabeledControl>

          {extraControls ? <div className="flex min-w-0 items-end">{extraControls}</div> : null}

          {filterBar ? (
            <>
              <div
                className="mx-0.5 hidden h-10 w-px self-end bg-gray-200 dark:bg-gray-700 lg:block"
                aria-hidden
              />
              <div className="flex min-w-0 items-end">{filterBar}</div>
            </>
          ) : null}
        </div>

        {filterPanel}
      </div>
    </section>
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
      <span
        className="text-[11px] font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500"
        {...(htmlFor ? {} : {})}
      >
        {htmlFor ? (
          <label htmlFor={htmlFor}>{label}</label>
        ) : (
          label
        )}
      </span>
      {children}
    </div>
  );
}
