"use client";

import { useEffect, useState } from "react";

import type { RepairGuideTab } from "../types";

const REPAIR_GUIDE_TAB_IDS = new Set<string>([
  "overview",
  "procedures",
  "wiring",
  "bulletins",
  "specifications",
  "ask",
]);

const parseStoredRepairGuideTab = (
  shopVehicleId: string,
  initialTab: RepairGuideTab
): RepairGuideTab => {
  if (typeof window === "undefined") return initialTab;
  if (initialTab !== "overview") return initialTab;
  const raw = sessionStorage.getItem(`repair-guide-tab:${shopVehicleId}`);
  if (raw != null && REPAIR_GUIDE_TAB_IDS.has(raw)) {
    return raw as RepairGuideTab;
  }
  return initialTab;
};

export const useRepairGuideTab = (
  shopVehicleId: string,
  initialTab: RepairGuideTab
) => {
  const [tab, setTab] = useState<RepairGuideTab>(() =>
    parseStoredRepairGuideTab(shopVehicleId, initialTab)
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    sessionStorage.setItem(`repair-guide-tab:${shopVehicleId}`, tab);
  }, [tab, shopVehicleId]);

  return { tab, setTab };
};
