import { getConcernsByOrder, getEstimateById } from "./mock-api";
import type { RequestScope } from "./mock-types";

import { mapEstimateAndConcernsToDrafts } from "./map-estimate-and-concerns-to-drafts";
import type { RepairOrderConcernDraft } from "./repair-order-concern-draft";

/**
 * Re-hydrates staged lines for one or all drafts from estimate + concern links.
 */
export async function mergeConcernDraftsFromServer(input: {
  estimateId: string;
  drafts: RepairOrderConcernDraft[];
  scope: RequestScope;
  /** When set, only this local draft id is merged; others are left unchanged. */
  localDraftId?: string | null;
}): Promise<RepairOrderConcernDraft[]> {
  const [estimate, concerns] = await Promise.all([
    getEstimateById(
      input.estimateId,
      input.scope.companyId ?? undefined,
      input.scope.shopId ?? undefined
    ),
    getConcernsByOrder(input.estimateId, input.scope),
  ]);
  const mapped = mapEstimateAndConcernsToDrafts(estimate, concerns, { includeUnlinkedServices: false });
  const mappedByServerConcernId = new Map(
    mapped
      .filter((draft) => draft.serverConcernId != null)
      .map((draft) => [draft.serverConcernId as string, draft])
  );

  return input.drafts.map((draft) => {
    if (input.localDraftId != null && draft.id !== input.localDraftId) {
      return draft;
    }
    if (!draft.serverConcernId) return draft;

    const mappedDraft = mappedByServerConcernId.get(draft.serverConcernId);
    if (!mappedDraft) return draft;

    return {
      ...draft,
      stagedCatalogItems: mappedDraft.stagedCatalogItems,
      stagedCatalogDirty: false,
    };
  });
}
