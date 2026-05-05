import { postOrderConcern } from "./mock-api";
import type { RequestScope } from "./mock-types";
import type { PostOrderConcernRecord } from "./mock-types";

import { mapDraftToPostOrderConcernBody, type RepairOrderConcernDraft } from "./repair-order-concern-draft";

export interface PostedConcernRef {
  draftId: string;
  record: PostOrderConcernRecord;
}

export async function postRepairOrderConcerns(
  estimateId: string,
  concernDrafts: RepairOrderConcernDraft[],
  scope: RequestScope
): Promise<PostedConcernRef[]> {
  const savedConcerns: PostedConcernRef[] = [];
  let persistIndex = 0;
  for (const draft of concernDrafts) {
    if (draft.notes.trim().length === 0 && draft.category.trim().length === 0) {
      continue;
    }
    const concernBody = mapDraftToPostOrderConcernBody(
      {
        ...draft,
        notes: draft.notes.trim().length > 0 ? draft.notes : draft.category,
        category: draft.category.trim().length > 0 ? draft.category : "General",
      },
      estimateId,
      persistIndex
    );
    const created = await postOrderConcern(concernBody, scope);
    savedConcerns.push({ draftId: draft.id, record: created });
    persistIndex += 1;
  }
  return savedConcerns;
}
