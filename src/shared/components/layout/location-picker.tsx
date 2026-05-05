"use client"; // Client: shop dropdown from LocationProvider

import { useEffect, useRef, useState } from "react";
import { Check, ChevronUp, MapPin } from "lucide-react";
import { useTranslations } from "next-intl";

import { useLocation } from "@/shared/providers/location-provider";

// ── Types ────────────────────────────────────────────

interface LocationPickerProps {
  isCollapsed?: boolean;
}

// ── Component ────────────────────────────────────────

const rowClassName =
  "flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-left text-sm dark:border-[#243044] dark:bg-[#111827]";

export function LocationPicker({ isCollapsed }: LocationPickerProps) {
  const {
    shops,
    selectedShopId,
    selectShop,
    switching,
    loading: locationLoading,
  } = useLocation();
  const t = useTranslations("sidebar");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function close(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  if (isCollapsed) {
    const hasNoShops = !locationLoading && shops.length === 0;
    const current = shops.find((s) => s._id === selectedShopId);
    const shopName = hasNoShops
      ? t("locationNoShops")
      : (current?.name ?? shops[0]?.name ?? t("location"));
    return (
      <div className="flex justify-center px-2 pb-3.5">
        <div
          className={`flex h-8 w-8 items-center justify-center rounded-lg ${
            hasNoShops
              ? "text-amber-600 dark:text-amber-400"
              : "text-teal-600 dark:text-teal-400"
          }`}
          title={shopName}
        >
          <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} />
        </div>
      </div>
    );
  }

  if (locationLoading && shops.length === 0) {
    return (
      <div className="relative px-3 pb-3">
        <div className={`${rowClassName} opacity-80`} aria-busy="true">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400" aria-hidden />
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-600 dark:text-slate-300">
            {t("locationLoading")}
          </span>
        </div>
      </div>
    );
  }

  if (shops.length === 0) {
    return (
      <div className="relative px-3 pb-3">
        <div
          className={`${rowClassName} border-amber-200 bg-amber-50/80 dark:border-amber-900/50 dark:bg-amber-950/30`}
          role="status"
        >
          <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-700 dark:text-amber-400" aria-hidden />
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-amber-900 dark:text-amber-100">
            {t("locationNoShops")}
          </span>
        </div>
      </div>
    );
  }

  if (shops.length === 1) {
    const shop = shops[0];
    if (!shop) return null;
    return (
      <div className="relative px-3 pb-3">
        <div
          className={`${rowClassName} cursor-default`}
          role="status"
          aria-label={t("location")}
        >
          <MapPin className="h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400" aria-hidden />
          <span className="min-w-0 flex-1 truncate font-medium text-slate-700 dark:text-slate-200">
            {shop.name}
          </span>
        </div>
      </div>
    );
  }

  const current = shops.find((s) => s._id === selectedShopId);
  const pickerDisabled = switching || locationLoading;

  return (
    <div ref={ref} className="relative px-3 pb-3">
      <button
        type="button"
        disabled={pickerDisabled}
        onClick={() => !pickerDisabled && setOpen((o) => !o)}
        aria-busy={switching}
        className="flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-left text-sm transition-colors hover:bg-slate-100 enabled:dark:hover:bg-[#1A2234] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#243044] dark:bg-[#111827]"
      >
        <MapPin className="h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
        <span className="min-w-0 flex-1 truncate font-medium text-slate-700 dark:text-slate-200">
          {switching ? t("locationSwitching") : (current?.name ?? t("selectLocation"))}
        </span>
        <ChevronUp
          className={`h-3 w-3 shrink-0 text-slate-400 transition-transform ${open ? "" : "rotate-180"}`}
        />
      </button>

      {open && !pickerDisabled && (
        <div className="brand-neutral absolute left-3 right-3 top-full z-50 mt-1 max-h-56 overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-[#243044] dark:bg-[#111827]">
          {shops.map((shop) => {
            const active = selectedShopId === shop._id;
            return (
              <button
                type="button"
                key={shop._id}
                disabled={pickerDisabled}
                onClick={() => {
                  selectShop(shop._id);
                  setOpen(false);
                }}
                className={`flex w-full items-center gap-2 px-3 py-2 text-sm transition-colors ${
                  active
                    ? "bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300"
                    : "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-[#1A2234]"
                }`}
              >
                <span className="min-w-0 flex-1 truncate">{shop.name}</span>
                {active && (
                  <Check className="h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
