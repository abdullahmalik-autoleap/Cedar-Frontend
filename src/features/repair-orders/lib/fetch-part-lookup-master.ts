import { serverAutoleapRequest, type ServerAutoleapScope } from "./mock-types";

export interface PartLookupMasterItem {
  name: string;
  nameSort?: string;
  partTerminologyID: string;
}

export interface PartLookupInventoryItem {
  _id?: string;
  title?: string;
  partNumber?: string;
  supplier?: string;
  [key: string]: unknown;
}

export interface PartLookupInventoryResponse {
  inventoryItems: PartLookupInventoryItem[];
}

const MASTER_CACHE_TTL_MS = 30 * 60 * 1000;
const masterCache = new Map<string, { expiresAt: number; rows: PartLookupMasterItem[] }>();

function scopeCacheKey(scope: ServerAutoleapScope): string {
  return `${scope.companyId ?? ""}:${scope.shopId ?? ""}`;
}

export async function fetchPartLookupMasterList(scope: ServerAutoleapScope): Promise<PartLookupMasterItem[]> {
  const key = scopeCacheKey(scope);
  const cached = masterCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.rows;
  }

  const rows = await serverAutoleapRequest<PartLookupMasterItem[]>("codeMaster/partLookItems", undefined, scope);
  const normalized = rows
    .filter((row) => row?.partTerminologyID && row?.name)
    .map((row) => ({
      name: row.name.trim(),
      nameSort: row.nameSort?.trim(),
      partTerminologyID: row.partTerminologyID,
    }));

  masterCache.set(key, { expiresAt: Date.now() + MASTER_CACHE_TTL_MS, rows: normalized });
  return normalized;
}

export async function fetchEstimatePartLookup(input: {
  estimateId: string;
  orderId: string;
  vehicleId: string;
  partTypeId: string;
  partType: string;
  scope: ServerAutoleapScope;
}): Promise<PartLookupInventoryResponse> {
  const qs = new URLSearchParams({
    partTypeId: input.partTypeId,
    partType: input.partType,
    orderId: input.orderId,
    vehicleId: input.vehicleId,
  });

  return serverAutoleapRequest<PartLookupInventoryResponse>(
    `estimate/partLookup/${encodeURIComponent(input.estimateId)}?${qs.toString()}`,
    undefined,
    input.scope
  );
}
