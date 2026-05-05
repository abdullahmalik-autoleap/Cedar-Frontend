"use client";

import { ExternalLink, Plus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

import { useNapaLauncher } from "../hooks/use-napa-launcher";
import { useNapaOnlineOrders } from "../hooks/use-napa-online-orders";
import type { NapaRoPart } from "../types";
import { NapaPartCard } from "./napa-part-card";

interface NapaPartsRailSectionProps {
  orderId: string | null | undefined;
  vehicleId: string | null | undefined;
  companyId: string | null | undefined;
  shopId: string | null | undefined;
  /** Flag-gated; caller decides whether the concern trigger is active. */
  enabled: boolean;
  /** Disables dnd-kit drag while another drag operation or phase isn't ready. */
  disableDrag?: boolean;
  /**
   * Dedupe set: NAPA parts whose `orderItemId` or `supplierPartId` already
   * appears as a staged catalog item are hidden from the rail.
   */
  assignedPartKeys?: Set<string>;
  /** Called when the user taps / keys-Enter on a card to assign to focused service. */
  onAssignPart?: (part: NapaRoPart) => void;
}

export const NapaPartsRailSection = ({
  orderId,
  vehicleId,
  companyId,
  shopId,
  enabled,
  disableDrag = false,
  assignedPartKeys,
  onAssignPart,
}: NapaPartsRailSectionProps) => {
  const t = useTranslations("napaCatalog");
  const locale = useLocale();
  const [launchError, setLaunchError] = useState<string | null>(null);

  const query = useNapaOnlineOrders({ orderId, companyId, shopId, enabled });

  const handleReturn = useCallback(async () => {
    // Query invalidation stubbed — services layer removed.
  }, []);

  const { launch, isMinting, isOpen } = useNapaLauncher({
    orderId,
    vehicleId,
    companyId,
    shopId,
    onReturn: handleReturn,
  });

  const handleLaunch = useCallback(async () => {
    setLaunchError(null);
    try {
      await launch();
    } catch (error) {
      const message = error instanceof Error ? error.message : t("launchError");
      setLaunchError(message);
      toast.error(message);
    }
  }, [launch, t]);

  const rawParts = query.data?.parts;
  const visibleParts = useMemo(() => {
    if (!rawParts) return [];
    if (!assignedPartKeys || assignedPartKeys.size === 0) return rawParts;
    return rawParts.filter((part) => {
      const dedupeCandidates = [
        part.orderItemId,
        part.supplierPartId,
        part.key,
      ].filter((value): value is string => Boolean(value));
      return !dedupeCandidates.some((key) => assignedPartKeys.has(key));
    });
  }, [assignedPartKeys, rawParts]);

  if (!enabled || !orderId) return null;

  const isLoading = query.isLoading;
  const hasParts = visibleParts.length > 0;
  const busy = isMinting || isOpen;

  return (
    <section className="mb-5 space-y-2" aria-label={t("title")}>
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {t("title")}
        </p>
        <span className="rounded-full bg-[#F0FDFA] px-2 py-0.5 text-[10px] font-medium text-[#0E7169] dark:bg-[rgba(14,113,105,0.15)] dark:text-[#99F6E4]">
          {t("brand")}
        </span>
      </div>
      <p className="text-[11px] text-slate-500 dark:text-slate-400">{t("hint")}</p>

      {isLoading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <div
              key={`napa-skeleton-${i.toString()}`}
              className="h-20 animate-pulse rounded-lg border border-slate-200 bg-slate-100 dark:border-[#243044] dark:bg-[#1A2234]"
            />
          ))}
        </div>
      ) : hasParts ? (
        <div className="flex flex-col gap-2">
          {visibleParts.map((part) => (
            <NapaPartCard
              key={part.key}
              part={part}
              locale={locale}
              disableDrag={disableDrag}
              onAssign={onAssignPart}
              labels={{
                cost: t("cost"),
                list: t("list"),
                qty: t("qty"),
                atStore: t("atStore"),
                assign: t("assign"),
              }}
            />
          ))}
        </div>
      ) : (
        <p className="text-xs text-slate-500 dark:text-slate-400">{t("empty")}</p>
      )}

      <button
        type="button"
        onClick={handleLaunch}
        disabled={busy}
        className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#0E7169]/40 bg-white px-3 py-1.5 text-xs font-semibold text-[#0E7169] shadow-xs transition-colors hover:border-[#0E7169] hover:bg-[#F0FDFA] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#0E7169]/60 dark:bg-[#111827] dark:text-[#99F6E4] dark:hover:bg-[rgba(14,113,105,0.15)]"
      >
        {hasParts ? (
          <Plus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden />
        ) : (
          <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden />
        )}
        <span>
          {isMinting
            ? t("launchingButton")
            : isOpen
              ? t("waitingButton")
              : hasParts
                ? t("addMoreButton")
                : t("findPartsButton")}
        </span>
      </button>

      {launchError ? (
        <p className="text-[11px] text-red-700 dark:text-red-400">{launchError}</p>
      ) : null}
    </section>
  );
};
