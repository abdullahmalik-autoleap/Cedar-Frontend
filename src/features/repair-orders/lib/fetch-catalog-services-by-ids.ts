import { serverAutoleapRequest, type ServerAutoleapScope } from "./mock-types";
import type { CatalogServiceRow } from "./mock-types";

import { parseCatalogServiceLineItems } from "./parse-catalog-service-line-items";

export async function fetchCatalogServicesByIds(
  serviceIds: string[],
  scope: ServerAutoleapScope,
): Promise<CatalogServiceRow[]> {
  const uniqueIds = Array.from(new Set(serviceIds.map((id) => id.trim()).filter((id) => id.length > 0)));
  if (uniqueIds.length === 0) {
    return [];
  }

  const serviceRows: CatalogServiceRow[] = await Promise.all(
    uniqueIds.map(async (serviceId) => {
      const row = await serverAutoleapRequest<CatalogServiceRow>(
        `services/${encodeURIComponent(serviceId)}`,
        undefined,
        scope,
      );
      return {
        ...row,
        _id: serviceId,
        items: parseCatalogServiceLineItems(row.items),
      };
    }),
  );

  const rowById = new Map(serviceRows.map((row) => [row._id, row]));
  return uniqueIds.flatMap((serviceId) => {
    const row = rowById.get(serviceId);
    return row ? [row] : [];
  });
}
