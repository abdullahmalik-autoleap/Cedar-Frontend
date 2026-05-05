import type { NormalizedTireRecord, TireCatalogSource } from "./mock-types";

export type TireQuoteAvailabilityScope =
  | "inStore"
  | "connectedStore"
  | "primarySupplier"
  | "otherSupplier";

export type TireQuoteArrivalWindow = "now" | "today" | "tomorrow" | "twoDays" | "threePlusDays";

export interface TireQuoteResultFilters {
  sources: TireCatalogSource[];
  brands: string[];
  seasons: string[];
  speedRatings: string[];
  loadIndexes: string[];
  availabilityScopes: TireQuoteAvailabilityScope[];
  arrivalWindows: TireQuoteArrivalWindow[];
  quickShip: boolean;
  primarySupplierOnly: boolean;
  inStockOnly: boolean;
  minQuantity: number;
  sortBy:
    | "price"
    | "availability"
    | "brand"
    | "bestAvailability"
    | "fastestArrival"
    | "primarySupplier";
}

export const TIRE_QUOTE_DEFAULT_FILTERS: TireQuoteResultFilters = {
  sources: [],
  brands: [],
  seasons: [],
  speedRatings: [],
  loadIndexes: [],
  availabilityScopes: [],
  arrivalWindows: [],
  quickShip: false,
  primarySupplierOnly: false,
  inStockOnly: false,
  minQuantity: 0,
  sortBy: "bestAvailability",
};

const QUICK_SHIP_WINDOW_DAYS = 3;

function parseDateMs(value: string): number | null {
  if (!value) return null;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function isLocalImmediate(record: NormalizedTireRecord): boolean {
  return record.source === "local" && record.inventory.inStock;
}

function isQuickShipEligible(record: NormalizedTireRecord, windowCutoffMs: number): boolean {
  if (isLocalImmediate(record)) return true;
  if (record.source === "local") return false;
  if (record.inventory.nearestLeadTime === "UpToTwoDays") return true;

  const deliveryDateMs = parseDateMs(record.inventory.nearestDeliveryDate);
  if (deliveryDateMs !== null && deliveryDateMs <= windowCutoffMs) return true;

  return (
    record.inventory.inStock &&
    record.inventory.nearestLeadTime.length === 0 &&
    record.inventory.nearestDeliveryDate.length === 0
  );
}

function availabilityRank(record: NormalizedTireRecord): number {
  if (record.inventory.bestChannel === "inStore") return 0;
  if (record.inventory.bestChannel === "connectedStore") return 1;
  if (record.inventory.bestChannel === "primarySupplier") return 2;
  if (record.inventory.bestChannel === "otherSupplier") return 3;
  return 4;
}

export function firstArrivalMs(record: NormalizedTireRecord): number {
  const candidates = [
    parseDateMs(record.inventory.nearestDeliveryDate),
    parseDateMs(record.inventory.primarySupplier?.estimatedDelivery ?? ""),
    parseDateMs(record.inventory.inStore?.estimatedDelivery ?? ""),
    ...record.inventory.connectedStores.map((item) => parseDateMs(item.estimatedDelivery)),
    ...record.inventory.otherSuppliers.map((item) => parseDateMs(item.estimatedDelivery)),
  ].filter((value): value is number => value != null);

  return candidates.length > 0 ? Math.min(...candidates) : Number.POSITIVE_INFINITY;
}

export function matchesArrivalWindow(record: NormalizedTireRecord, window: TireQuoteArrivalWindow): boolean {
  const arrivalMs = firstArrivalMs(record);
  if (!Number.isFinite(arrivalMs)) return false;

  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const arrival = new Date(arrivalMs);
  arrival.setHours(0, 0, 0, 0);
  const days = Math.ceil((arrival.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));

  if (window === "now") return record.inventory.bestChannel === "inStore";
  if (window === "today") return days <= 0;
  if (window === "tomorrow") return days === 1;
  if (window === "twoDays") return days <= 2;
  return days >= 3;
}

export function matchesAvailabilityScope(record: NormalizedTireRecord, scope: TireQuoteAvailabilityScope): boolean {
  if (scope === "inStore") return (record.inventory.inStore?.quantity ?? 0) > 0;
  if (scope === "connectedStore") return record.inventory.connectedStores.some((item) => item.quantity > 0);
  if (scope === "primarySupplier") return (record.inventory.primarySupplier?.quantity ?? 0) > 0;
  return record.inventory.otherSuppliers.some((item) => item.quantity > 0);
}

export type TireQuoteFilterOmitKey =
  | "sources"
  | "brands"
  | "seasons"
  | "speedRatings"
  | "loadIndexes"
  | "availabilityScopes"
  | "arrivalWindows";

/** Empty array for a facet means “no restriction” (all options included). */
export function matchesTireRecordFilters(row: NormalizedTireRecord, filters: TireQuoteResultFilters): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const windowCutoff = new Date(today);
  windowCutoff.setDate(windowCutoff.getDate() + QUICK_SHIP_WINDOW_DAYS);
  const windowCutoffMs = windowCutoff.getTime();

  if (filters.sources.length > 0 && !filters.sources.includes(row.source)) return false;
  if (filters.brands.length > 0 && !filters.brands.includes(row.brand)) return false;
  if (filters.seasons.length > 0 && !filters.seasons.includes(row.season)) return false;
  if (filters.speedRatings.length > 0 && row.speedRating && !filters.speedRatings.includes(row.speedRating)) {
    return false;
  }
  if (filters.speedRatings.length > 0 && !row.speedRating) return false;
  if (filters.loadIndexes.length > 0 && row.loadIndex && !filters.loadIndexes.includes(row.loadIndex)) {
    return false;
  }
  if (filters.loadIndexes.length > 0 && !row.loadIndex) return false;

  if (filters.availabilityScopes.length > 0) {
    const any = filters.availabilityScopes.some((scope) => matchesAvailabilityScope(row, scope));
    if (!any) return false;
  }

  if (filters.arrivalWindows.length > 0) {
    const any = filters.arrivalWindows.some((window) => matchesArrivalWindow(row, window));
    if (!any) return false;
  }

  if (filters.primarySupplierOnly && !row.inventory.primarySupplier) return false;
  if (filters.quickShip && !isQuickShipEligible(row, windowCutoffMs)) return false;
  if (filters.inStockOnly && !row.inventory.inStock) return false;
  if (filters.minQuantity > 0 && row.inventory.totalQuantity < filters.minQuantity) return false;
  return true;
}

/** Match filters but ignore one facet group (for facet counts). */
export function matchesTireRecordFiltersOmit(
  row: NormalizedTireRecord,
  filters: TireQuoteResultFilters,
  omit: TireQuoteFilterOmitKey
): boolean {
  const patched: TireQuoteResultFilters = { ...filters, [omit]: [] as never };
  return matchesTireRecordFilters(row, patched);
}

export function filterTireRecords(rows: NormalizedTireRecord[], filters: TireQuoteResultFilters): NormalizedTireRecord[] {
  return rows.filter((row) => matchesTireRecordFilters(row, filters));
}

function sortFilteredRecords(sorted: NormalizedTireRecord[], filters: TireQuoteResultFilters): NormalizedTireRecord[] {
  if (filters.quickShip) {
    sorted.sort((left, right) => {
      const rankDelta = availabilityRank(left) - availabilityRank(right);
      if (rankDelta !== 0) return rankDelta;

      const leftDelivery = parseDateMs(left.inventory.nearestDeliveryDate);
      const rightDelivery = parseDateMs(right.inventory.nearestDeliveryDate);
      if (leftDelivery !== null && rightDelivery !== null && leftDelivery !== rightDelivery) {
        return leftDelivery - rightDelivery;
      }
      if (leftDelivery !== null && rightDelivery === null) return -1;
      if (rightDelivery !== null && leftDelivery === null) return 1;

      return left.price - right.price;
    });
    return sorted;
  }

  if (filters.sortBy === "availability") {
    sorted.sort((left, right) => {
      const quantityDelta = right.inventory.totalQuantity - left.inventory.totalQuantity;
      if (quantityDelta !== 0) return quantityDelta;
      return left.price - right.price;
    });
    return sorted;
  }

  if (filters.sortBy === "bestAvailability") {
    sorted.sort((left, right) => {
      const rankDelta = availabilityRank(left) - availabilityRank(right);
      if (rankDelta !== 0) return rankDelta;
      return left.price - right.price;
    });
    return sorted;
  }

  if (filters.sortBy === "fastestArrival") {
    sorted.sort((left, right) => {
      const leftArrival = firstArrivalMs(left);
      const rightArrival = firstArrivalMs(right);
      if (leftArrival !== rightArrival) return leftArrival - rightArrival;
      return left.price - right.price;
    });
    return sorted;
  }

  if (filters.sortBy === "primarySupplier") {
    sorted.sort((left, right) => {
      const leftPrimary = left.inventory.primarySupplier ? 0 : 1;
      const rightPrimary = right.inventory.primarySupplier ? 0 : 1;
      if (leftPrimary !== rightPrimary) return leftPrimary - rightPrimary;
      return left.price - right.price;
    });
    return sorted;
  }

  if (filters.sortBy === "brand") {
    sorted.sort((left, right) => {
      const brandDelta = left.brand.localeCompare(right.brand);
      if (brandDelta !== 0) return brandDelta;
      return left.price - right.price;
    });
    return sorted;
  }

  sorted.sort((left, right) => left.price - right.price);
  return sorted;
}

export function applyClientFilters(rows: NormalizedTireRecord[], filters: TireQuoteResultFilters): NormalizedTireRecord[] {
  const filtered = filterTireRecords(rows, filters);
  return sortFilteredRecords([...filtered], filters);
}

function setsEqual<T>(a: readonly T[], b: readonly T[]): boolean {
  if (a.length !== b.length) return false;
  const setA = new Set(a);
  return b.every((item) => setA.has(item));
}

export function areTireQuoteFiltersEqual(a: TireQuoteResultFilters, b: TireQuoteResultFilters): boolean {
  return (
    setsEqual(a.sources, b.sources) &&
    setsEqual(a.brands, b.brands) &&
    setsEqual(a.seasons, b.seasons) &&
    setsEqual(a.speedRatings, b.speedRatings) &&
    setsEqual(a.loadIndexes, b.loadIndexes) &&
    setsEqual(a.availabilityScopes, b.availabilityScopes) &&
    setsEqual(a.arrivalWindows, b.arrivalWindows) &&
    a.quickShip === b.quickShip &&
    a.primarySupplierOnly === b.primarySupplierOnly &&
    a.inStockOnly === b.inStockOnly &&
    a.minQuantity === b.minQuantity &&
    a.sortBy === b.sortBy
  );
}

export function tireQuoteActiveFilterCount(
  filters: TireQuoteResultFilters,
  context: {
    availableSources: TireCatalogSource[];
    allBrands: string[];
    allSeasons: string[];
    allSpeedRatings: string[];
    allLoadIndexes: string[];
  }
): number {
  let count = 0;

  if (filters.sources.length > 0 && !setsEqual(filters.sources, context.availableSources)) {
    count += 1;
  }
  if (filters.brands.length > 0 && !setsEqual(filters.brands, context.allBrands)) {
    count += 1;
  }
  if (filters.seasons.length > 0 && !setsEqual(filters.seasons, context.allSeasons)) {
    count += 1;
  }
  if (filters.speedRatings.length > 0 && !setsEqual(filters.speedRatings, context.allSpeedRatings)) {
    count += 1;
  }
  if (filters.loadIndexes.length > 0 && !setsEqual(filters.loadIndexes, context.allLoadIndexes)) {
    count += 1;
  }

  const allScopes: TireQuoteAvailabilityScope[] = [
    "inStore",
    "connectedStore",
    "primarySupplier",
    "otherSupplier",
  ];
  const allArrivals: TireQuoteArrivalWindow[] = ["now", "today", "tomorrow", "twoDays", "threePlusDays"];

  if (filters.availabilityScopes.length > 0 && !setsEqual(filters.availabilityScopes, allScopes)) {
    count += 1;
  }
  if (filters.arrivalWindows.length > 0 && !setsEqual(filters.arrivalWindows, allArrivals)) {
    count += 1;
  }

  if (filters.quickShip) count += 1;
  if (filters.primarySupplierOnly) count += 1;
  if (filters.inStockOnly) count += 1;
  if (filters.minQuantity > 0) count += 1;

  return count;
}

/** Toggle a value in a multi-select facet; empty array means “all selected”. */
export function toggleFacetValue<T>(current: T[], allValues: T[], value: T): T[] {
  if (allValues.length === 0) return [];
  const isFullSelection =
    current.length === 0 || (current.length === allValues.length && allValues.every((v) => current.includes(v)));

  if (isFullSelection) {
    return allValues.filter((v) => v !== value);
  }

  if (current.includes(value)) {
    const next = current.filter((v) => v !== value);
    if (next.length === 0) return [];
    return next;
  }

  const next = [...current, value];
  if (next.length === allValues.length && allValues.every((v) => next.includes(v))) {
    return [];
  }
  return next;
}

export function isFacetValueChecked<T>(current: T[], allValues: T[], value: T): boolean {
  if (allValues.length === 0) return true;
  const isFullSelection =
    current.length === 0 || (current.length === allValues.length && allValues.every((v) => current.includes(v)));
  if (isFullSelection) return true;
  return current.includes(value);
}
