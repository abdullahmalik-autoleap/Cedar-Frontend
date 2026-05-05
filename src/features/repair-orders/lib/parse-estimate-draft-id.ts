/**
 * Extracts the new estimate id from POST /estimates (shape varies slightly by API version).
 */
export function parseEstimateDraftId(raw: unknown): string {
  if (raw == null || typeof raw !== "object") {
    throw new Error("Invalid estimate draft response");
  }
  const r = raw as Record<string, unknown>;
  if (typeof r._id === "string") {
    return r._id;
  }
  if (typeof r.estimateId === "string") {
    return r.estimateId;
  }
  throw new Error("Invalid estimate draft response: missing id");
}
