"use client"; // Client: interactive flag card with navigation

import { Flag } from "lucide-react";
import { useTranslations } from "next-intl";

import { AppButton } from "@/shared/components/ui/app-button";
import { AppInfoChip } from "@/shared/components/ui/app-info-chip";
import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

// ── Types ────────────────────────────────────────────

interface ServiceDetailFlagCardProps {
  isResolved: boolean;
  latestMessage?: string;
  onViewFlag: () => void;
}

// ── Component ────────────────────────────────────────

export const ServiceDetailFlagCard = ({
  isResolved,
  latestMessage,
  onViewFlag,
}: ServiceDetailFlagCardProps) => {
  const t = useTranslations("techJobDetail");

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex items-center gap-1">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center">
          <Flag
            className={cn("h-6 w-6", isResolved ? "text-green-700" : "text-red-700")}
          />
        </div>
        <span className={cn(textStyle.body, "flex-1 truncate text-slate-900")}>
          {isResolved ? t("flagResolved") : t("flagRaised")}
        </span>
      </div>

      {latestMessage && (
        <div className="mt-3 w-full">
          <AppInfoChip label={latestMessage} type="simple" expand />
        </div>
      )}

      <div className="mt-3">
        <AppButton
          text={t("viewFlag")}
          buttonStyle="destructive"
          buttonType="outlined"
          expand
          onPress={onViewFlag}
        />
      </div>
    </div>
  );
};
