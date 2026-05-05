import { getConcernsByOrder } from "./mock-api";
import type { RequestScope } from "./mock-types";

import type { RepairOrderConcernDraft } from "./repair-order-concern-draft";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/**
 * Resolves the Mongo _id of the focused service line for PartsTech `serviceId` query param.
 */
export async function resolvePartsTechServiceId(input: {
  estimateId: string;
  draft: RepairOrderConcernDraft;
  /** `clientLineId` of the focused service row (must be catalogKind === "service"). */
  focusedClientLineId: string;
  scope: RequestScope;
}): Promise<string | null> {
  const { draft, focusedClientLineId } = input;
  const staged = draft.stagedCatalogItems ?? [];
  const focused = staged.find(
    (row) => row.clientLineId === focusedClientLineId && row.catalogKind === "service"
  );
  if (!focused) return null;

  if (typeof focused.serverLineId === "string" && focused.serverLineId.length > 0) {
    return focused.serverLineId;
  }

  if (!draft.serverConcernId) return null;

  const concerns = await getConcernsByOrder(input.estimateId, input.scope);
  const concern = concerns.find((c) => c._id === draft.serverConcernId);
  const services = concern?.services;
  if (!Array.isArray(services)) return null;

  for (const row of services) {
    if (!isRecord(row)) continue;
    const id = typeof row._id === "string" ? row._id : "";
    if (!id) continue;
    const serviceId = typeof row.serviceId === "string" ? row.serviceId : undefined;
    const title = typeof row.title === "string" ? row.title : "";

    if (serviceId && serviceId === focused.catalogId) {
      return id;
    }
    if (title.length > 0 && title === focused.title) {
      return id;
    }
  }

  return null;
}
