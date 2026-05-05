"use client"; // Client: context provider with timer state + callback queue

import { createContext, useCallback, useContext, useRef, useState } from "react";

import { useActiveServiceTimer } from "../../clock/hooks/use-clock-status";
import { PendingStartBanner } from "../components/pending-start-banner";

// ── Types ────────────────────────────────────────────

interface PendingState {
  activeServiceName: string;
  newServiceName: string;
  execute: (opts?: { forceStart?: boolean }) => void;
}

interface PendingServiceStartContextValue {
  requestServiceStart: (
    newServiceName: string,
    workId: string,
    execute: (opts?: { forceStart?: boolean }) => void,
  ) => void;
}

const COUNTDOWN_MS = 5_000;

// ── Context ──────────────────────────────────────────

const PendingServiceStartContext =
  createContext<PendingServiceStartContextValue | null>(null);

// ── Provider ─────────────────────────────────────────

export function PendingServiceStartProvider({ children }: { children: React.ReactNode }) {
  const { data: activeTimer } = useActiveServiceTimer();
  const [pending, setPending] = useState<PendingState | null>(null);
  const pendingRef = useRef<PendingState | null>(null);

  const cancel = useCallback(() => {
    pendingRef.current = null;
    setPending(null);
  }, []);

  const handleExpired = useCallback(() => {
    const p = pendingRef.current;
    pendingRef.current = null;
    setPending(null);
    p?.execute({ forceStart: true });
  }, []);

  const requestServiceStart = useCallback(
    (newServiceName: string, workId: string, execute: (opts?: { forceStart?: boolean }) => void) => {
      const inProgressLog = activeTimer?.timeLogs?.find((l) => l.isInProgress);

      if (!inProgressLog || inProgressLog.workId === workId) {
        execute();
        return;
      }

      const activeServiceName = inProgressLog.title ?? "Active service";
      const state: PendingState = { activeServiceName, newServiceName, execute };
      pendingRef.current = state;
      setPending(state);
    },
    [activeTimer],
  );

  return (
    <PendingServiceStartContext.Provider value={{ requestServiceStart }}>
      {children}
      {pending && (
        <PendingStartBanner
          activeServiceName={pending.activeServiceName}
          newServiceName={pending.newServiceName}
          durationMs={COUNTDOWN_MS}
          onExpired={handleExpired}
          onCancel={cancel}
        />
      )}
    </PendingServiceStartContext.Provider>
  );
}

// ── Hook ─────────────────────────────────────────────

export function usePendingServiceStart() {
  const ctx = useContext(PendingServiceStartContext);
  if (!ctx) {
    throw new Error("usePendingServiceStart must be used within PendingServiceStartProvider");
  }
  return ctx;
}
