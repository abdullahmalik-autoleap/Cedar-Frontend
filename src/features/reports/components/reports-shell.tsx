"use client"; // Client: manages URL state for date range

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { FeatureKey, track, useTrackFeatureView } from "@/shared/lib/analytics";
import { PRESET_NAMES, resolvePreset, type PresetName } from "@/shared/lib/date-range-utils";
import { useLocation } from "@/shared/providers/location-provider";

import { useReportsRecent } from "../hooks/use-reports-recent";
import { ReportsNavV1 } from "./reports-nav-v1";
import { ReportsCommandPalette } from "./reports-command-palette";

// ── Types ────────────────────────────────────────────
interface ReportsShellProps {
  children: ReactNode;
}

// ── Component ────────────────────────────────────────
export const ReportsShell = ({ children }: ReportsShellProps) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { selectedCompanyId, selectedShopId } = useLocation();

  const { track: trackRecent } = useReportsRecent();

  const [paletteOpen, setPaletteOpen] = useState(false);

  const fromParam = searchParams.get("from");
  const toParam = searchParams.get("to");

  const didInitUrl = useRef(false);

  const reportKey = pathname.split("/").filter(Boolean).at(-1);
  useTrackFeatureView(FeatureKey.REPORTS, {
    companyId: selectedCompanyId,
    reportKey,
    section: reportKey,
    shopId: selectedShopId,
  });

  // Analytics: track report views
  useEffect(() => {
    track("reports.viewed", {
      action: "viewed",
      company_id: selectedCompanyId ?? undefined,
      feature: FeatureKey.REPORTS,
      report_key: reportKey,
      shop_id: selectedShopId ?? undefined,
    });
  }, [reportKey, selectedCompanyId, selectedShopId]);

  // Track recent: fire whenever pathname changes to a report sub-page
  useEffect(() => {
    if (pathname.startsWith("/reports/")) {
      trackRecent(pathname);
    }
  }, [pathname, trackRecent]);

  // URL initialisation (date range)
  useEffect(() => {
    if (didInitUrl.current) return;
    const params = new URLSearchParams(searchParams.toString());
    let changed = false;

    const validFrom = fromParam && /^\d{4}-\d{2}-\d{2}$/.test(fromParam);
    const validTo = toParam && /^\d{4}-\d{2}-\d{2}$/.test(toParam);

    if (!validFrom || !validTo) {
      const presetRaw = searchParams.get("preset");
      const presetName: PresetName =
        presetRaw && PRESET_NAMES.includes(presetRaw as PresetName) ? (presetRaw as PresetName) : "last30";
      const defaultRange = resolvePreset(presetName);
      params.set("from", defaultRange.start);
      params.set("to", defaultRange.end);
      params.set("preset", presetName);
      changed = true;
    }

    if (!params.get("dateType")) {
      params.set("dateType", "finalizeDate");
      changed = true;
    }

    // Clean up legacy params
    params.delete("view");
    params.delete("start");

    if (changed) {
      didInitUrl.current = true;
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
      return;
    }
    didInitUrl.current = true;
  }, [fromParam, toParam, pathname, router, searchParams]);

  // ⌘K global shortcut
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div
      className="flex min-h-0 flex-1 bg-slate-50 dark:bg-gray-950"
      data-testid="reports-shell"
    >
      <ReportsNavV1 />
      <div className="min-w-0 flex-1 overflow-y-auto px-4 py-4 md:px-6 md:py-5">
        {children}
      </div>

      <ReportsCommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </div>
  );
};
