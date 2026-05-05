"use client";

import { X } from "lucide-react";
import { useTranslations } from "next-intl";

import { EntityManagementFlyout } from "@/shared/components/layout/entity-management-flyout";

import { useReviewConfiguration } from "@/features/reviews/hooks/use-reviews";

import { ReviewSettingsDialogInner } from "./review-settings-dialog-inner";

// ── Types ────────────────────────────────────────────

interface ReviewsSettingsDialogProps {
  open: boolean;
  onClose: () => void;
  companyId: string | null;
  shopId: string | null;
  locationLoading: boolean;
}

// ── Component ────────────────────────────────────────

export const ReviewsSettingsDialog = ({
  open,
  onClose,
  companyId,
  shopId,
  locationLoading,
}: ReviewsSettingsDialogProps) => {
  const t = useTranslations("reviews");

  const { data: config, isLoading: configLoading, error: configError } = useReviewConfiguration(
    companyId,
    shopId,
    locationLoading,
    open
  );

  const configKey =
    config != null
      ? `${config.review?._id ?? "review"}-${String(config.serverTime ?? 0)}`
      : "pending";

  return (
    <EntityManagementFlyout
      open={open}
      onClose={onClose}
      titleId="reviews-settings-title"
      title={t("settingsTitle")}
      description={t("settingsSubtitle")}
      headerActions={
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-gray-100"
          aria-label={t("settingsClose")}
        >
          <X className="h-5 w-5" strokeWidth={1.5} />
        </button>
      }
    >
      <div className="flex min-h-0 flex-1 flex-col">
        {configLoading ? (
          <div className="flex-1 px-6 py-10 text-sm text-gray-600 dark:text-gray-400">{t("settingsLoading")}</div>
        ) : configError ? (
          <div className="flex flex-1 flex-col px-6 py-6">
            <p className="text-sm text-red-700 dark:text-red-300">{t("settingsLoadError")}</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 self-start rounded-full bg-gray-200 px-3 py-1 text-xs font-semibold dark:bg-gray-700"
            >
              {t("settingsClose")}
            </button>
          </div>
        ) : config ? (
          <ReviewSettingsDialogInner
            key={configKey}
            config={config}
            onClose={onClose}
            companyId={companyId}
            shopId={shopId}
            locationLoading={locationLoading}
          />
        ) : (
          <div className="flex-1 px-6 py-6 text-sm text-gray-600 dark:text-gray-400">{t("settingsNoData")}</div>
        )}
      </div>
    </EntityManagementFlyout>
  );
};
