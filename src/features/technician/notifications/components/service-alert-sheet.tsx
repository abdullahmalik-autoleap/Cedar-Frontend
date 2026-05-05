"use client"; // Client: interactive alert bottom sheet with acknowledge action

import {
  AlertTriangle,
  Play,
  Pause,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { AppButton } from "@/shared/components/ui/app-button";
import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import type { UnreadAlert } from "../types";

// ── Types ────────────────────────────────────────────

interface ServiceAlertSheetProps {
  alerts: UnreadAlert[];
  onAcknowledge: () => void;
  isAcknowledging: boolean;
}

// ── Helpers ──────────────────────────────────────────

const HEADING_ICON: Record<string, typeof Play> = {
  Resumed: Play,
  Started: Play,
  Paused: Pause,
  Completed: CheckCircle2,
  Restarted: RotateCcw,
};

function getHeadingColor(heading: string): string {
  if (heading === "Paused")
    return "text-amber-600 bg-amber-50 border-amber-200";
  if (heading === "Completed")
    return "text-green-700 bg-green-50 border-green-200";
  return "text-teal-700 bg-teal-50 border-teal-200";
}

function resolveHeading(alert: UnreadAlert): string {
  if (alert.heading) return alert.heading;
  return "Started";
}

// ── Single alert row ─────────────────────────────────

const AlertRow = ({
  alert,
  useFR,
}: {
  alert: UnreadAlert;
  useFR: boolean;
}) => {
  const heading = resolveHeading(alert);
  const title = (useFR ? alert.titleFR : alert.title) || alert.title || heading;
  const text = (useFR ? alert.textFR : alert.text) || alert.text;
  const Icon = HEADING_ICON[heading] ?? AlertTriangle;
  const colorClasses = getHeadingColor(heading);

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={cn(
          "inline-flex items-center gap-2 rounded-full border px-4 py-2",
          colorClasses,
        )}
      >
        <Icon className="h-5 w-5" strokeWidth={1.5} />
        <span className={cn(textStyle.label)}>{title}</span>
      </div>
      <p className={cn(textStyle.body, "text-center text-slate-700")}>
        {text}
      </p>
    </div>
  );
};

// ── Component ────────────────────────────────────────

export const ServiceAlertSheet = ({
  alerts,
  onAcknowledge,
  isAcknowledging,
}: ServiceAlertSheetProps) => {
  const t = useTranslations("serviceAlerts");
  const locale = useLocale();
  const useFR = locale?.toLowerCase().startsWith("fr");

  return (
    <div className="fixed inset-0 z-[60] flex flex-col justify-end">
      <div className="absolute inset-0 bg-black/50" />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-label={t("acknowledge")}
        className="relative flex flex-col rounded-t-xl bg-white shadow-xl"
      >
        {/* Handle bar */}
        <div className="flex justify-center pt-2 pb-0">
          <div className="h-1 w-10 rounded-full bg-slate-300" />
        </div>

        <div className="px-5 pt-4 pb-6">
          <div className="flex flex-col gap-4">
            {alerts.map((alert) => (
              <AlertRow key={alert._id} alert={alert} useFR={useFR} />
            ))}
          </div>

          <div className="mt-6">
            <AppButton
              text={t("acknowledge")}
              buttonStyle="primary"
              buttonType="filled"
              size="lg"
              expand
              loading={isAcknowledging}
              onPress={onAcknowledge}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
