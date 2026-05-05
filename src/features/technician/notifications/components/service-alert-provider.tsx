"use client"; // Client: renders alert overlay from global query state

import { useCallback, useMemo } from "react";

import type { UnreadAlert } from "../types";
import {
  useAcknowledgeAlerts,
  useTechUnreadAlerts,
} from "../hooks/use-tech-alerts";

import { ServiceAlertSheet } from "./service-alert-sheet";

// ── Filters ──────────────────────────────────────────

const SERVICE_CLOCK_HEADINGS = new Set([
  "Started",
  "Resumed",
  "Paused",
  "Completed",
  "Restarted",
]);

/**
 * Office-initiated clock actions have a known heading ("Resumed", "Paused", etc.).
 * Start/switch actions arrive with an empty heading but `entityAction: "updated"`.
 */
function isServiceClockAlert(alert: UnreadAlert): boolean {
  if (alert.isFromTech) return false;
  if (alert.heading && SERVICE_CLOCK_HEADINGS.has(alert.heading)) return true;
  if (!alert.heading && alert.entityAction === "updated") return true;
  return false;
}

// ── Component ────────────────────────────────────────

/**
 * Mounts at the tech layout level. Polls for unread service-status alerts
 * and shows a blocking bottom sheet when the office starts/pauses/resumes/
 * completes/restarts the tech's clock. Multiple related alerts (e.g. pause
 * one service + start another) are grouped into a single sheet.
 */
export const ServiceAlertProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { data } = useTechUnreadAlerts();
  const { mutate: acknowledgeAll, isPending } = useAcknowledgeAlerts();

  const pendingAlerts = useMemo(
    () => data?.unreadAlerts?.filter(isServiceClockAlert) ?? [],
    [data],
  );

  const handleAcknowledge = useCallback(() => {
    if (pendingAlerts.length === 0) return;
    acknowledgeAll(pendingAlerts.map((a) => a._id));
  }, [acknowledgeAll, pendingAlerts]);

  return (
    <>
      {children}
      {pendingAlerts.length > 0 && (
        <ServiceAlertSheet
          alerts={pendingAlerts}
          onAcknowledge={handleAcknowledge}
          isAcknowledging={isPending}
        />
      )}
    </>
  );
};
