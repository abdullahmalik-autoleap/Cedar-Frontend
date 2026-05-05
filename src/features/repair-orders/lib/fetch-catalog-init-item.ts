import { serverAutoleapRequest, type ServerAutoleapScope } from "./mock-types";
import type { CatalogItem, CatalogItemApiType } from "./mock-types";

export async function fetchCatalogItemViaInitData(
  itemId: string,
  apiType: CatalogItemApiType,
  scope: ServerAutoleapScope,
): Promise<CatalogItem | null> {
  const trimmed = itemId.trim();
  if (!trimmed.length) {
    return null;
  }

  try {
    const data = await serverAutoleapRequest<{ item: CatalogItem | null }>(
      `items/init/data/${encodeURIComponent(trimmed)}?type=${apiType}`,
      undefined,
      scope,
    );
    const item = data.item;
    if (!item) {
      return null;
    }
    const resolvedId = item._id?.trim() || trimmed;
    return { ...item, _id: resolvedId };
  } catch {
    return null;
  }
}
