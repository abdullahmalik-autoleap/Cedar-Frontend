"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const MIN_MS_BEFORE_RETURN = 3_000;

export interface UseNapaLauncherParams {
  orderId: string | null | undefined;
  vehicleId: string | null | undefined;
  companyId: string | null | undefined;
  shopId: string | null | undefined;
  /** Called when the user likely returned from the NAPA popup. */
  onReturn: () => void | Promise<void>;
}

export interface UseNapaLauncherResult {
  /** Open NAPA PunchOut in a popup for this RO. */
  launch: () => Promise<void>;
  /** Mint-in-flight. */
  isMinting: boolean;
  /** Popup is open and we're awaiting the user's return. */
  isOpen: boolean;
  /** Last mint error surfaced to the caller for inline messaging. */
  error: Error | null;
}

/**
 * Launches the NAPA PunchOut popup for a repair order.
 *
 * Backend integration is stubbed — `launch` is a no-op until the
 * services layer is reconnected.
 */
export function useNapaLauncher({
  onReturn,
}: UseNapaLauncherParams): UseNapaLauncherResult {
  const expectingReturnRef = useRef(false);
  const popupRef = useRef<Window | null>(null);
  const launchedAtRef = useRef(0);
  const onReturnRef = useRef(onReturn);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    onReturnRef.current = onReturn;
  }, [onReturn]);

  useEffect(() => {
    const runReturn = () => {
      setIsOpen(false);
      void Promise.resolve(onReturnRef.current?.()).catch(() => {});
    };

    const maybeReturn = () => {
      if (!expectingReturnRef.current) return;
      if (Date.now() - launchedAtRef.current < MIN_MS_BEFORE_RETURN) return;
      expectingReturnRef.current = false;
      popupRef.current = null;
      runReturn();
    };

    const handleVisibility = () => {
      if (document.visibilityState !== "visible") return;
      maybeReturn();
    };

    window.addEventListener("focus", maybeReturn);
    document.addEventListener("visibilitychange", handleVisibility);

    const interval = window.setInterval(() => {
      if (!expectingReturnRef.current) return;
      const w = popupRef.current;
      if (w != null && !w.closed) return;
      if (Date.now() - launchedAtRef.current < MIN_MS_BEFORE_RETURN) return;
      expectingReturnRef.current = false;
      popupRef.current = null;
      runReturn();
    }, 500);

    return () => {
      window.removeEventListener("focus", maybeReturn);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.clearInterval(interval);
    };
  }, []);

  const launch = useCallback(async () => {
    // Stubbed — no backend mint endpoint available.
  }, []);

  return {
    launch,
    isMinting: false,
    isOpen,
    error: null,
  };
}
