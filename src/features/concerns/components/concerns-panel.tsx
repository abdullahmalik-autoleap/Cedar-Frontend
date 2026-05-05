"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { Typography } from "@/shared/components/ui/typography";

import { ConcernCreateSlideover } from "@/features/concerns/components/concern-create-slideover";
import { ConcernsTable } from "@/features/concerns/components/concerns-table";
import { useArchiveConcern } from "@/features/concerns/hooks/use-archive-concern";
import { useConcerns } from "@/features/concerns/hooks/use-concerns";
import { useReorderConcerns } from "@/features/concerns/hooks/use-reorder-concerns";
import type { Concern } from "@/features/concerns/types";

interface ConcernsPanelProps {
  companyId: string | null;
  shopId: string | null;
  locationLoading: boolean;
}

export const ConcernsPanel = ({ companyId, shopId, locationLoading }: ConcernsPanelProps) => {
  const t = useTranslations("catalog");
  const locale = useLocale();
  const concernsQuery = useConcerns(companyId, shopId, !locationLoading);
  const archiveMutation = useArchiveConcern({ companyId, shopId });
  const reorderMutation = useReorderConcerns({ companyId, shopId });
  const [slideoverOpen, setSlideoverOpen] = useState(false);
  const [selectedConcern, setSelectedConcern] = useState<Concern | null>(null);
  const [orderedIds, setOrderedIds] = useState<string[] | null>(null);

  const baseConcerns = useMemo(() => concernsQuery.data ?? [], [concernsQuery.data]);

  const concerns = useMemo(() => {
    if (!orderedIds) {
      return baseConcerns;
    }
    const map = new Map(baseConcerns.map((item) => [item.id, item]));
    const next = orderedIds.map((id) => map.get(id)).filter((item): item is Concern => item != null);
    return next.length === baseConcerns.length ? next : baseConcerns;
  }, [baseConcerns, orderedIds]);

  useEffect(() => {
    setOrderedIds(null);
  }, [baseConcerns]);

  const tableLoading = locationLoading || concernsQuery.isLoading;
  const canReorder =
    Boolean(companyId && shopId) && !tableLoading && concerns.length > 1 && !concernsQuery.isError;

  const emptyHint =
    !tableLoading && !concernsQuery.isError && concerns.length === 0
      ? t("concernsEmptyState")
      : null;

  async function handleArchive(concern: Concern) {
    try {
      await archiveMutation.mutateAsync(concern.id);
      toast.success(t("concernsArchivedToast"));
    } catch (error) {
      const message = error instanceof Error ? error.message : t("concernsArchiveError");
      toast.error(message);
    }
  }

  function handleReorder(ordered: Concern[]) {
    setOrderedIds(ordered.map((item) => item.id));
    reorderMutation.mutate(
      ordered.map((item, index) => ({ id: item.id, position: index })),
      {
        onError: () => {
          setOrderedIds(null);
          toast.error(t("concernsReorderError"));
        },
      },
    );
  }

  return (
    <div
      data-testid="catalog-concerns-panel"
      className="mb-4 rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900 dark:shadow-none"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 px-4 py-3 dark:border-gray-800">
        <div>
          <Typography variant="h4" color="emphasis">
            {t("concernsTitle")}
          </Typography>
          <Typography variant="body" color="muted" className="mt-1">
            {t("concernsSubtitle")}
          </Typography>
        </div>
        <Button
          type="button"
          data-testid="catalog-concerns-add"
          onClick={() => {
            setSelectedConcern(null);
            setSlideoverOpen(true);
          }}
          disabled={locationLoading || !companyId || !shopId}
        >
          {t("concernsCreateButton")}
        </Button>
      </div>

      {concernsQuery.isError ? (
        <div className="border-t border-red-100 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          {t("concernsLoadError")}
        </div>
      ) : (
        <ConcernsTable
          concerns={concerns}
          activeLocale={locale}
          loading={tableLoading}
          emptyHint={emptyHint}
          sortable={canReorder}
          onReorder={canReorder ? handleReorder : undefined}
          onEdit={(concern) => {
            setSelectedConcern(concern);
            setSlideoverOpen(true);
          }}
          onArchive={handleArchive}
        />
      )}

      <ConcernCreateSlideover
        open={slideoverOpen}
        onClose={() => {
          setSlideoverOpen(false);
          setSelectedConcern(null);
        }}
        companyId={companyId}
        shopId={shopId}
        concern={selectedConcern}
      />
    </div>
  );
};
