// ── Global search response → UI hits (command palette) ─────────────────────

export interface GlobalSearchHit {
  id: string;
  title: string;
  subtitle: string;
  href: string;
}

const EMPTY_HITS: GlobalSearchHit[] = [];

const getRecord = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === "object" ? (value as Record<string, unknown>) : null;

const toLabel = (entry: Record<string, unknown>) => {
  const customer = getRecord(entry.customer);
  const vehicle = getRecord(entry.vehicle);
  const order = getRecord(entry.order);

  return (
    (customer?.fullName as string | undefined) ||
    (customer?.displayName as string | undefined) ||
    (vehicle?.name as string | undefined) ||
    (order?.code as string | undefined) ||
    (entry.title as string | undefined) ||
    (entry.code as string | undefined) ||
    (entry.searchField as string | undefined)?.split(" ").slice(0, 5).join(" ") ||
    "Result"
  );
};

const toHref = (entry: Record<string, unknown>): string => {
  const customer = getRecord(entry.customer);
  const customerId = customer?.customerId;
  if (typeof customerId === "string" && customerId.length > 0) {
    return `/customers/${customerId}`;
  }

  const order = getRecord(entry.order);
  const orderId = order?.orderId;
  if (typeof orderId === "string" && orderId.length > 0) {
    return `/repair-orders/${orderId}`;
  }

  const entryOrderId = entry.orderId;
  if (typeof entryOrderId === "string" && entryOrderId.length > 0) {
    return `/repair-orders/${entryOrderId}`;
  }

  return "/";
};

/** Cap merged bucket rows shown in the overlay (API may return more per bucket). */
export const GLOBAL_SEARCH_OVERLAY_MAX_HITS = 20;

export function normalizeGlobalSearchHits(payload: unknown): GlobalSearchHit[] {
  const root = getRecord(payload);
  const data = getRecord(root?.data);
  const searchResult = getRecord(data?.searchResult);
  if (!searchResult) return EMPTY_HITS;

  const hits: GlobalSearchHit[] = [];
  Object.entries(searchResult).forEach(([bucketName, bucketValue]) => {
    const bucket = getRecord(bucketValue);
    const rows = Array.isArray(bucket?.data) ? bucket.data : [];
    rows.forEach((row, index) => {
      const entry = getRecord(row);
      if (!entry) return;
      const id = (entry._id as string | undefined) || `${bucketName}-${index}`;
      hits.push({
        id: `${bucketName}-${id}`,
        title: toLabel(entry),
        subtitle: bucketName,
        href: toHref(entry),
      });
    });
  });
  return hits.slice(0, GLOBAL_SEARCH_OVERLAY_MAX_HITS);
}
