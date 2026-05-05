"use client"; // Client: interactive photo grid (UI shell only)

import { Camera } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

// ── Types ────────────────────────────────────────────

interface InspectionVehicleOverviewProps {
  images?: Array<{ url: string; position: string } | null>;
}

const POSITIONS = ["FL", "FR", "RL", "RR"] as const;

// ── Component ────────────────────────────────────────

export const InspectionVehicleOverview = ({
  images,
}: InspectionVehicleOverviewProps) => {
  const t = useTranslations("techInspection");

  return (
    <div className="mb-6">
      <h3 className={cn("mb-2 text-slate-900", textStyle.h4)}>
        {t("vehicleOverview")}
      </h3>
      <div className="flex gap-2">
        {POSITIONS.map((pos, idx) => {
          const img = images?.[idx];
          return (
            <button
              key={pos}
              type="button"
              className="flex aspect-square flex-1 flex-col items-center justify-center rounded-lg border border-slate-200 bg-white transition-colors hover:bg-slate-50"
              aria-label={`${t("capturePhoto")} ${pos}`}
            >
              {img?.url ? (
                <img
                  src={img.url}
                  alt={pos}
                  className="h-full w-full rounded-lg object-cover"
                />
              ) : (
                <>
                  <Camera className="mb-1 h-5 w-5 text-slate-400" />
                  <span className={cn(textStyle.captionMedium, "text-slate-500")}>
                    {pos}
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
