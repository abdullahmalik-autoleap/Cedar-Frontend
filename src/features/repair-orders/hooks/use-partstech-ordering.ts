"use client"; // Client: window focus + window.open

import { useCallback, useEffect, useRef, useState } from "react";

const MIN_MS_BEFORE_RETURN = 3_000;

interface UsePartsTechOrderingOptions {
  /** Called when the user likely returned from the PartsTech tab (focus / closed popup). */
  onReturn: () => void | Promise<void>;
}

/**
 * Tracks a PartsTech session opened in a new tab and fires `onReturn` when the user comes back.
 *
 * Detection strategy: focus / visibilitychange on *this* window, plus polling
 * the popup's `.closed` property when a window reference is available.
 * We intentionally omit `noopener` so that `window.open` returns a usable
 * reference — PartsTech is a trusted integration partner.
 */
export function usePartsTechOrdering({ onReturn }: UsePartsTechOrderingOptions) {
  const expectingReturnRef = useRef(false);
  const popupRef = useRef<Window | null>(null);
  const launchedAtRef = useRef(0);
  const onReturnRef = useRef(onReturn);
  const [isPartsTechOpen, setIsPartsTechOpen] = useState(false);

  useEffect(() => {
    onReturnRef.current = onReturn;
  }, [onReturn]);

  useEffect(() => {
    const runReturn = () => {
      setIsPartsTechOpen(false);
      void Promise.resolve(onReturnRef.current?.()).catch(() => {
        // Parent handles errors / toasts
      });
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

  const launch = useCallback((url: string): boolean => {
    expectingReturnRef.current = true;
    launchedAtRef.current = Date.now();

    const w = window.open(url, "_blank");
    popupRef.current = w;

    if (!w) {
      expectingReturnRef.current = false;
      return false;
    }

    setIsPartsTechOpen(true);
    return true;
  }, []);

  return { launch, isPartsTechOpen };
}
