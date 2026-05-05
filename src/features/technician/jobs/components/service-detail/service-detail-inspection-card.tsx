"use client"; // Client: interactive inspection card with navigation + status

import { CheckCircle2, Search } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { AppButton } from "@/shared/components/ui/app-button";
import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

// ── Types ────────────────────────────────────────────

interface ServiceDetailInspectionCardProps {
  inspectionLabel?: string;
  inspectionStatus?: string;
  href: string;
}

// ── Component ────────────────────────────────────────

export const ServiceDetailInspectionCard = ({
  inspectionLabel,
  inspectionStatus,
  href,
}: ServiceDetailInspectionCardProps) => {
  const t = useTranslations("techJobDetail");
  const isCompleted = inspectionStatus === "completed";
  const isInProgress = inspectionStatus === "inProgress" || inspectionStatus === "inprogress";

  const buttonText = isCompleted
    ? t("viewInspection")
    : isInProgress
      ? t("continueInspection")
      : t("startInspection");

  const buttonStyle = "secondary";

  return (
    <Link href={href}>
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-1">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center">
            {isCompleted ? (
              <CheckCircle2 className="h-6 w-6 text-green-600" />
            ) : (
              <Search className="h-6 w-6 text-blue-700" />
            )}
          </div>
          <span className={cn(textStyle.body, "flex-1 truncate text-slate-900")}>
            {inspectionLabel ?? t("courtesyInspection")}
          </span>
          {isCompleted && (
            <span className={cn(textStyle.captionMedium, "rounded-full bg-green-50 px-2 py-0.5 text-green-700")}>
              {t("status_completed")}
            </span>
          )}
        </div>

        <div className="mt-3">
          <AppButton
            text={buttonText}
            buttonStyle={buttonStyle}
            buttonType="outlined"
            expand
            onPress={() => {}}
          />
        </div>
      </div>
    </Link>
  );
};
