"use client";

import type { ReactNode } from "react";
import { useEffect, useCallback } from "react";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import type { AppButtonStyle, AppButtonType } from "./app-button";
import { AppButton } from "./app-button";

// ── Types ────────────────────────────────────────────

interface AppPopupProps {
  open: boolean;
  onDismiss?: () => void;
  icon?: ReactNode;
  message: string;
  primaryLabel: string;
  onPrimary: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  primaryStyle?: AppButtonStyle;
  secondaryStyle?: AppButtonStyle;
  primaryType?: AppButtonType;
  secondaryType?: AppButtonType;
}

// ── Component ────────────────────────────────────────

export const AppPopup = ({
  open,
  onDismiss,
  icon,
  message,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
  primaryStyle = "primary",
  secondaryStyle = "primary",
  primaryType = "filled",
  secondaryType = "outlined",
}: AppPopupProps) => {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape" && onDismiss) onDismiss();
    },
    [onDismiss],
  );

  useEffect(() => {
    if (open) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
      return () => {
        document.removeEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "";
      };
    }
  }, [open, handleKeyDown]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/54"
        onClick={onDismiss}
      />
      <div className="relative mx-8 max-w-sm rounded-xl bg-white p-6 shadow-xl">
        {icon && <div className="mb-5 flex justify-center">{icon}</div>}

        <p className={cn(textStyle.body, "text-center text-slate-700")}>
          {message}
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <AppButton
            text={primaryLabel}
            onPress={onPrimary}
            buttonStyle={primaryStyle}
            buttonType={primaryType}
            expand
          />
          {secondaryLabel && onSecondary && (
            <AppButton
              text={secondaryLabel}
              onPress={onSecondary}
              buttonStyle={secondaryStyle}
              buttonType={secondaryType}
              expand
            />
          )}
        </div>
      </div>
    </div>
  );
};
