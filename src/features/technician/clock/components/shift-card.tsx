"use client"; // Client: uses hooks for clock status + timer state

import { useCallback, useEffect, useState } from "react";
import { Clock, LoaderCircle, Play, Square, Wrench } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import {
  useClockStatus,
  useClockToggle,
  useActiveServiceTimer,
  isClockedIn,
  getClockInStart,
} from "../hooks/use-clock-status";
import { formatDuration } from "../../jobs/lib/timer-utils";

// ── Types ────────────────────────────────────────────

interface ShiftCardProps {
  techId: string;
  /** When true, skip the "Start Your Shift" hero and always render the timer layout. */
  alwaysExpanded?: boolean;
}

// ── Component ────────────────────────────────────────

export const ShiftCard = ({ techId, alwaysExpanded = false }: ShiftCardProps) => {
  const t = useTranslations("techHome");
  const { data: clockData, isLoading: clockLoading } = useClockStatus();
  const { data: activeService } = useActiveServiceTimer();
  const clockToggle = useClockToggle();
  const clockedIn = isClockedIn(clockData);
  const clockInStart = getClockInStart(clockData);
  const pendingClockState = clockToggle.isPending ? clockToggle.variables : null;

  const [clockElapsed, setClockElapsed] = useState(0);
  useEffect(() => {
    if (!clockedIn || !clockInStart) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset display when clocked out
      setClockElapsed(0);
      return;
    }
    const startMs = new Date(clockInStart).getTime();
    const tick = () => setClockElapsed(Math.max(0, Date.now() - startMs));
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [clockedIn, clockInStart]);

  const handleToggleClock = useCallback(() => {
    clockToggle.mutate(!clockedIn);
  }, [clockToggle, clockedIn]);

  const activeServiceRecord = activeService?.currentActiveService as
    | Record<string, unknown>
    | null
    | undefined;
  const techWorkStatus = (
    activeServiceRecord?.tech as Record<string, unknown> | undefined
  )?.workStatus;
  const activeServiceTitle =
    techWorkStatus === "inprogress"
      ? (activeServiceRecord?.title as string | undefined)
      : undefined;

  // Before clock-in: large, inviting "Start Your Shift" hero
  if (!alwaysExpanded && !clockedIn && !clockToggle.isPending) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col items-center gap-4">
          <button
            onClick={handleToggleClock}
            disabled={clockToggle.isPending || clockLoading}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-green-700 text-white shadow-sm transition-all active:scale-95 hover:brightness-90 disabled:opacity-50"
            aria-label={t("clockIn")}
          >
            <Play className="ml-0.5 h-7 w-7" fill="currentColor" />
          </button>
          <p className={cn(textStyle.h4, "text-slate-900")}>
            {t("startYourShift")}
          </p>
        </div>
      </div>
    );
  }

  // Pending / clocked-in state
  const statusLabel = pendingClockState == null
    ? t("clockedIn")
    : pendingClockState
      ? t("clockingIn")
      : t("clockingOut");

  return (
    <div className="rounded-lg border border-teal-700 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={handleToggleClock}
            disabled={clockToggle.isPending || clockLoading}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-red-700 text-white transition-all active:scale-95 hover:brightness-90 disabled:opacity-50"
            aria-label={t("clockOut")}
            aria-busy={clockToggle.isPending}
          >
            {clockToggle.isPending ? (
              <LoaderCircle className="h-5 w-5 animate-spin" />
            ) : (
              <Square className="h-5 w-5" fill="currentColor" />
            )}
          </button>
          <div>
            <p className={cn(textStyle.captionMedium, "text-slate-500")}>
              {statusLabel}
            </p>
            <p className={cn(textStyle.h3, "tabular-nums text-slate-900")}>
              {formatDuration(clockElapsed)}
            </p>
          </div>
        </div>

        {/* Active service badge */}
        <div className="flex items-center gap-2 rounded-lg bg-teal-50 px-3 py-2">
          <Clock className="h-4 w-4 shrink-0 text-teal-700" strokeWidth={1.5} />
          <span className={cn(textStyle.captionMedium, "text-teal-700")}>
            {t("shiftActive")}
          </span>
        </div>
      </div>

      {/* Active service context */}
      {activeServiceTitle && (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
          <Wrench className="h-4 w-4 shrink-0 text-slate-500" strokeWidth={1.5} />
          <p className={cn(textStyle.caption, "truncate text-slate-700")}>
            {t("workingOn", { service: activeServiceTitle })}
          </p>
        </div>
      )}
    </div>
  );
};
