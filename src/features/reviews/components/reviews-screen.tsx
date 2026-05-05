"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/shared/components/ui/button";
import { useLocation } from "@/shared/providers/location-provider";

import {
  useReviewRatings,
  useSyncGoogleReviewsMutation,
} from "@/features/reviews/hooks/use-reviews";
import type { ReviewTableRow } from "@/features/reviews/types";

import { ReviewsActions } from "./reviews-actions";
import { ReviewsSettingsDialog } from "./reviews-settings-dialog";
import { ReviewsSummary } from "./reviews-summary";
import { ReviewsTable } from "./reviews-table";
import { SendReviewRequestModal } from "./send-review-request-modal";

export const ReviewsScreen = () => {
  const t = useTranslations("reviews");
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [sendRequestOpen, setSendRequestOpen] = useState(false);

  const { data, isLoading, isFetching, error, refetch } = useReviewRatings(
    selectedCompanyId,
    selectedShopId,
    locationLoading
  );

  const syncMutation = useSyncGoogleReviewsMutation(selectedCompanyId, selectedShopId);

  const tableRows = useMemo((): ReviewTableRow[] => {
    if (!data) return [];
    const internal = data.internal.recents.map(
      (r): ReviewTableRow => ({ ...r, source: "internal" })
    );
    const google = data.google.recents.map((r): ReviewTableRow => ({ ...r, source: "google" }));
    return [...internal, ...google];
  }, [data]);

  const showTableLoading = isLoading || isFetching;

  return (
    <div className="min-h-0 flex-1 bg-slate-50 font-sans dark:bg-[#0A0E1A]">
      <div className="mx-auto max-w-[1600px] px-4 py-4 md:px-6 md:py-5">
        <header className="mb-4">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{t("title")}</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t("subtitle")}</p>
        </header>

        <ReviewsActions
          onOpenSettings={() => setSettingsOpen(true)}
          onSyncGoogle={() => void syncMutation.mutateAsync()}
          onSendRequest={() => setSendRequestOpen(true)}
          syncPending={syncMutation.isPending}
          settingsLabel={t("openSettings")}
          syncLabel={t("syncGoogle")}
          sendRequestLabel={t("sendRequest")}
          syncAriaBusy={syncMutation.isPending}
        />

        {syncMutation.isError ? (
          <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
            {t("syncGoogleError")}
          </div>
        ) : null}

        <ReviewsSettingsDialog
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          companyId={selectedCompanyId}
          shopId={selectedShopId}
          locationLoading={locationLoading}
        />

        <SendReviewRequestModal
          open={sendRequestOpen}
          onClose={() => setSendRequestOpen(false)}
          companyId={selectedCompanyId}
          shopId={selectedShopId}
          locationLoading={locationLoading}
        />

        {error ? (
          <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
            <p>{t("loadError")}</p>
            <Button
              type="button"
              variant="primary"
              size="sm"
              className="mt-3 text-xs"
              onClick={() => void refetch()}
            >
              {t("retryLoad")}
            </Button>
          </div>
        ) : (
          <>
            <div className="mb-8 grid gap-6 lg:grid-cols-2">
              <ReviewsSummary
                total={data?.internal.total}
                isLoading={isLoading && !data}
                heading={t("summaryHeadingInternal")}
                emptyMessage={t("summaryEmptyInternal")}
                note={t("summaryNoteInternal")}
              />
              <ReviewsSummary
                total={data?.google.total}
                isLoading={isLoading && !data}
                heading={t("summaryHeadingGoogle")}
                emptyMessage={t("summaryEmptyGoogle")}
                note={t("summaryNoteGoogle")}
              />
            </div>
            <ReviewsTable rows={tableRows} loading={showTableLoading} />
          </>
        )}
      </div>
    </div>
  );
};
