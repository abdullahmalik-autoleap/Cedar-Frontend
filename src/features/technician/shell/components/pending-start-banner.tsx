"use client"; // Client: animated countdown banner with user interaction

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

// ── Types ────────────────────────────────────────────

interface PendingStartBannerProps {
  activeServiceName: string;
  newServiceName: string;
  durationMs: number;
  onExpired: () => void;
  onCancel: () => void;
}

// ── Component ────────────────────────────────────────

export const PendingStartBanner = ({
  activeServiceName,
  newServiceName,
  durationMs,
  onExpired,
  onCancel,
}: PendingStartBannerProps) => {
  const t = useTranslations("techJobDetail");
  const [animating, setAnimating] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    requestAnimationFrame(() => setAnimating(true));
    timerRef.current = setTimeout(onExpired, durationMs);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [durationMs, onExpired]);

  return (
    <button
      type="button"
      onClick={onCancel}
      className="fixed bottom-16 left-0 right-0 z-[35] md:bottom-0"
      aria-label={t("pendingStart_cancel")}
    >
      <div className="mx-2 mb-2 overflow-hidden rounded-lg border border-amber-300 bg-amber-50 shadow-lg">
        {/* Progress strip */}
        <div className="h-1 w-full bg-amber-300/20">
          <div
            className="h-full bg-amber-300 transition-[width] ease-linear"
            style={{
              width: animating ? "0%" : "100%",
              transitionDuration: `${durationMs}ms`,
            }}
          />
        </div>

        <div className="flex items-center gap-2 px-3 py-2.5">
          <p className={cn(textStyle.caption, "flex-1 text-left text-amber-700")}>
            {t("pendingStart_pausing")}{" "}
            <span className="font-semibold">{activeServiceName}</span>{" "}
            {t("pendingStart_toStart")}{" "}
            <span className="font-semibold">{newServiceName}</span>
          </p>
          <span className={cn(textStyle.captionMedium, "shrink-0 text-amber-700")}>
            <X className="h-4 w-4" />
          </span>
        </div>
      </div>
    </button>
  );
};
