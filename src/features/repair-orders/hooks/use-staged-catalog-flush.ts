"use client";

import { useEffect, useRef } from "react";

import type { RepairOrderConcernDraft } from "../lib/repair-order-concern-draft";

interface UseStagedCatalogFlushArgs {
  estimateId: string | undefined;
  concernDrafts: RepairOrderConcernDraft[];
  saveStagedDraft: (input: {
    estimateId: string;
    draft: RepairOrderConcernDraft;
  }) => Promise<unknown>;
}

function draftSaveSignature(draft: RepairOrderConcernDraft): string {
  const staged = (draft.stagedCatalogItems ?? []).map((row) => ({
    clientLineId: row.clientLineId,
    parentServiceId: row.parentServiceId ?? null,
    catalogKind: row.catalogKind,
    catalogId: row.catalogId,
    title: row.title,
    titleFr: row.titleFr ?? null,
    lineItemType: row.lineItemType ?? null,
    quantity: row.quantity ?? null,
    unitPrice: row.unitPrice ?? null,
    isTaxable: row.isTaxable ?? null,
    discountType: row.discountType ?? null,
    discountValue: row.discountValue ?? null,
    saveStatus: row.saveStatus,
  }));
  return JSON.stringify({
    concernId: draft.serverConcernId ?? null,
    stagedCatalogDirty: draft.stagedCatalogDirty === true,
    staged,
  });
}

export const useStagedCatalogFlush = ({
  estimateId,
  concernDrafts,
  saveStagedDraft,
}: UseStagedCatalogFlushArgs) => {
  const failedSignatureByDraftRef = useRef<Map<string, string>>(new Map());
  /**
   * Tracks draft IDs that currently have an active save in flight. A draft is
   * only allowed one concurrent save at a time — overlapping saves for the
   * same draft can each submit an unresolved service (no serverLineId yet) as
   * a brand-new server service, which is the root cause of phantom "Untitled"
   * services appearing after rapid add/move operations.
   */
  const inFlightDraftIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!estimateId) return;

    const pendingDrafts = concernDrafts.flatMap((draft) => {
      if (!draft.serverConcernId) return [];
      // Skip if a save for this draft is already in progress. The effect will
      // re-run after the save resolves and state is updated with serverLineIds.
      if (inFlightDraftIdsRef.current.has(draft.id)) return [];
      const hasPendingRows = (draft.stagedCatalogItems ?? []).some((staged) => staged.saveStatus === "pending");
      if (hasPendingRows || draft.stagedCatalogDirty) {
        const signature = draftSaveSignature(draft);
        const previousFailedSignature = failedSignatureByDraftRef.current.get(draft.id);
        if (previousFailedSignature === signature) {
          return [];
        }
        return [{ draft, signature }];
      }
      return [];
    });
    if (pendingDrafts.length === 0) return;

    for (const { draft } of pendingDrafts) {
      inFlightDraftIdsRef.current.add(draft.id);
    }

    void (async () => {
      for (const { draft, signature } of pendingDrafts) {
        try {
          await saveStagedDraft({
            estimateId,
            draft,
          });
          failedSignatureByDraftRef.current.delete(draft.id);
        } catch {
          // saveStagedDraft handles draft-level error state and messaging.
          failedSignatureByDraftRef.current.set(draft.id, signature);
        } finally {
          inFlightDraftIdsRef.current.delete(draft.id);
        }
      }
    })();
  }, [concernDrafts, estimateId, saveStagedDraft]);
};
