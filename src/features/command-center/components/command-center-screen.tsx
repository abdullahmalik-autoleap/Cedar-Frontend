"use client";

// ── Imports ──────────────────────────────────────────
import { useEffect, useState } from "react";

import { FeatureKey, track } from "@/shared/lib/analytics";
import { useLocation } from "@/shared/providers/location-provider";

import { useCommandCenterSocket } from "../hooks/use-command-center-socket";
import { useNeedsAction } from "../hooks/use-needs-action";
import { useTodaysPulse } from "../hooks/use-todays-pulse";
import { useTodaysSchedule } from "../hooks/use-todays-schedule";
import { useVehiclesInShop } from "../hooks/use-vehicles-in-shop";

import { CommandCenterDndProvider } from "./command-center-dnd-provider";
import { CommandCenterHeader } from "./command-center-header";
import { CustomerSearchPalette } from "./customer-search-palette";
import { NeedsActionStrip } from "./needs-action-strip";
import { TeamRosterStrip } from "./team-roster-strip";
import { TodaysPulse } from "./todays-pulse";
import { TodaysSchedule } from "./todays-schedule";
import { VehiclesInShop } from "./vehicles-in-shop";

// ── Component ────────────────────────────────────────
export const CommandCenterScreen = () => {
  const [searchOpen, setSearchOpen] = useState(false);
  const { selectedCompanyId, selectedShopId } = useLocation();

  useEffect(() => {
    track("command_center.opened", {
      action: "opened",
      company_id: selectedCompanyId ?? undefined,
      feature: FeatureKey.COMMAND_CENTER,
      shop_id: selectedShopId ?? undefined,
    });
  }, [selectedCompanyId, selectedShopId]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        track("command_center.search_executed", {
          action: "opened_search_palette",
          company_id: selectedCompanyId ?? undefined,
          feature: FeatureKey.COMMAND_CENTER,
          query_length: 0,
          result_count: 0,
          shop_id: selectedShopId ?? undefined,
        });
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedCompanyId, selectedShopId]);

  const vehicles = useVehiclesInShop();
  const schedule = useTodaysSchedule();
  const pulse = useTodaysPulse();
  useCommandCenterSocket();

  const needsAction = useNeedsAction(vehicles.data, schedule.pendingRequests.length);

  const revenueValue = pulse.data.revenue?.value ?? 0;
  const isRefreshing = vehicles.isFetching || schedule.isFetching || pulse.isFetching;

  return (
    <div className="bg-slate-50 dark:bg-[#0C1222]" data-testid="command-center-screen">
      <CommandCenterHeader
        appointmentsCount={schedule.schedule.upcoming.length}
        carsInShopCount={vehicles.data.rows.length}
        isRefreshing={isRefreshing}
        onSearchClick={() => {
          track("command_center.search_executed", {
            action: "opened_search_palette",
            company_id: selectedCompanyId ?? undefined,
            feature: FeatureKey.COMMAND_CENTER,
            query_length: 0,
            result_count: 0,
            shop_id: selectedShopId ?? undefined,
          });
          setSearchOpen(true);
        }}
        revenueValue={revenueValue}
      />

      <div className="space-y-4 px-4 py-4 sm:px-6 sm:py-6">
        <NeedsActionStrip counts={needsAction} />
        <TodaysPulse />

        <CommandCenterDndProvider>
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.6fr_1fr]">
            <VehiclesInShop />
            <div className="space-y-4 xl:max-h-[calc(100vh-220px)] xl:overflow-hidden">
              <TeamRosterStrip />
              <TodaysSchedule />
            </div>
          </div>
        </CommandCenterDndProvider>
      </div>

      <CustomerSearchPalette onOpenChange={setSearchOpen} open={searchOpen} />
    </div>
  );
};
